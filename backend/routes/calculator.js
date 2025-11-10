const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Calculate cost based on selections
router.post('/calculate', (req, res) => {
  const { platforms, operatingSystems, apps, products, additionalServices, billingPeriod } = req.body;

  let totalCost = 0;
  const breakdown = {
    platforms: [],
    operatingSystems: [],
    apps: [],
    products: [],
    additionalServices: [],
    total: 0
  };

  // Helper function to fetch and calculate costs
  const calculateCategory = (ids, tableName, categoryName) => {
    return new Promise((resolve) => {
      if (!ids || ids.length === 0) {
        resolve(0);
        return;
      }

      const placeholders = ids.map(() => '?').join(',');
      db.all(`SELECT * FROM ${tableName} WHERE id IN (${placeholders})`, ids, (err, rows) => {
        if (err) {
          console.error(`Error fetching ${tableName}:`, err);
          resolve(0);
          return;
        }

        const selectedPeriod = billingPeriod || 'month';
        const categoryTotal = rows.reduce((sum, row) => {
          // Parse prices JSON
          let prices = {};
          try {
            prices = row.prices ? JSON.parse(row.prices) : {};
          } catch (e) {
            prices = {};
          }
          
          // Get price for selected period, fallback to cost if not available
          const periodPrice = prices[selectedPeriod] !== undefined ? prices[selectedPeriod] : row.cost;
          
          breakdown[categoryName].push({
            name: row.name,
            cost: periodPrice,
            description: row.description,
            billing_period: selectedPeriod,
            prices: prices
          });
          return sum + periodPrice;
        }, 0);

        resolve(categoryTotal);
      });
    });
  };

  // Calculate all categories
  Promise.all([
    calculateCategory(platforms, 'platforms', 'platforms'),
    calculateCategory(operatingSystems, 'operating_systems', 'operatingSystems'),
    calculateCategory(apps, 'apps', 'apps'),
    calculateCategory(products, 'products', 'products'),
    calculateCategory(additionalServices, 'additional_services', 'additionalServices')
  ]).then(costs => {
    totalCost = costs.reduce((sum, cost) => sum + cost, 0);
    breakdown.total = totalCost;
    res.json(breakdown);
  });
});

// Get all available options
router.get('/options', (req, res) => {
  const tables = {
    platforms: 'platforms',
    operatingSystems: 'operating_systems',
    apps: 'apps',
    products: 'products',
    additionalServices: 'additional_services'
  };

  const result = {};
  let completed = 0;

  Object.keys(tables).forEach(key => {
    db.all(`SELECT * FROM ${tables[key]}`, (err, rows) => {
      if (err) {
        console.error(`Error fetching ${tables[key]}:`, err);
        result[key] = [];
      } else {
        // Parse prices JSON for each row
        result[key] = rows.map(row => {
          let prices = {};
          try {
            prices = row.prices ? JSON.parse(row.prices) : {};
          } catch (e) {
            prices = {};
          }
          return {
            ...row,
            prices: prices
          };
        });
      }
      completed++;
      if (completed === Object.keys(tables).length) {
        res.json(result);
      }
    });
  });
});

module.exports = router;

