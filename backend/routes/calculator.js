const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { calculateGST } = require('../utils/gstCalculator');

// Calculate cost based on selections
router.post('/calculate', async (req, res) => {
  const { platforms, operatingSystems, apps, products, additionalServices, billingPeriods } = req.body;

  let totalCost = 0;
  let totalNonTaxable = 0;
  let totalTaxable = 0;
  let totalCGST = 0;
  let totalSGST = 0;
  let totalIGST = 0;
  let grandTotal = 0;
  
  const breakdown = {
    platforms: [],
    operatingSystems: [],
    apps: [],
    products: [],
    additionalServices: [],
    total: 0,
    taxBreakdown: {
      nonTaxable: 0,
      taxable: 0,
      cgst: 0,
      sgst: 0,
      igst: 0,
      grandTotal: 0
    }
  };

  // Default billing periods if not provided
  const defaultBillingPeriods = {
    platforms: 'month',
    operatingSystems: 'month',
    apps: 'month',
    products: 'month',
    additionalServices: 'month'
  };
  
  const categoryBillingPeriods = billingPeriods || defaultBillingPeriods;

  // Helper function to fetch and calculate costs
  const calculateCategory = async (ids, tableName, categoryName) => {
    if (!ids || ids.length === 0) {
      return 0;
    }

    try {
      const placeholders = ids.map((_, i) => `$${i + 1}`).join(',');
      const result = await db.query(
        `SELECT * FROM ${tableName} WHERE id IN (${placeholders})`,
        ids
      );

      const rows = result.rows;
      const selectedPeriod = categoryBillingPeriods[categoryName] || 'month';
      const categoryTotal = rows.reduce((sum, row) => {
        // Parse prices JSON
        let prices = {};
        try {
          prices = row.prices ? JSON.parse(row.prices) : {};
        } catch (e) {
          prices = {};
        }
        
        // Get price for selected period, fallback to cost if not available
        const periodPrice = prices[selectedPeriod] !== undefined ? parseFloat(prices[selectedPeriod]) : parseFloat(row.cost);
        
        // Get tax information
        const taxType = row.tax_type || 'exclusive';
        const taxRate = parseFloat(row.tax_rate || 0);
        const transactionType = row.transaction_type || 'intra';
        
        // Calculate GST if tax rate > 0
        let gstBreakdown = null;
        let baseAmount = periodPrice;
        let finalAmount = periodPrice;
        
        if (taxRate > 0) {
          const isInclusive = taxType === 'inclusive';
          gstBreakdown = calculateGST(periodPrice, taxRate, isInclusive, transactionType);
          baseAmount = gstBreakdown.baseAmount;
          finalAmount = gstBreakdown.totalAmount;
          
          // Accumulate tax totals
          totalTaxable += baseAmount;
          totalCGST += gstBreakdown.cgst;
          totalSGST += gstBreakdown.sgst;
          totalIGST += gstBreakdown.igst;
        } else {
          // No tax
          totalNonTaxable += periodPrice;
        }
        
        breakdown[categoryName].push({
          id: row.id,
          name: row.name,
          cost: periodPrice,
          baseAmount: baseAmount,
          finalAmount: finalAmount,
          description: row.description,
          billing_period: selectedPeriod,
          prices: prices,
          taxType: taxType,
          taxRate: taxRate,
          transactionType: transactionType,
          gst: gstBreakdown
        });
        return sum + finalAmount;
      }, 0);

      return categoryTotal;
    } catch (err) {
      console.error(`Error fetching ${tableName}:`, err);
      return 0;
    }
  };

  try {
    // Calculate all categories
    const costs = await Promise.all([
      calculateCategory(platforms, 'platforms', 'platforms'),
      calculateCategory(operatingSystems, 'operating_systems', 'operatingSystems'),
      calculateCategory(apps, 'apps', 'apps'),
      calculateCategory(products, 'products', 'products'),
      calculateCategory(additionalServices, 'additional_services', 'additionalServices')
    ]);
    
    totalCost = costs.reduce((sum, cost) => sum + cost, 0);
    grandTotal = totalNonTaxable + totalTaxable + totalCGST + totalSGST + totalIGST;
    
    breakdown.total = totalCost;
    // Always include tax breakdown, even if all values are 0
    breakdown.taxBreakdown = {
      nonTaxable: +totalNonTaxable.toFixed(2),
      taxable: +totalTaxable.toFixed(2),
      cgst: +totalCGST.toFixed(2),
      sgst: +totalSGST.toFixed(2),
      igst: +totalIGST.toFixed(2),
      grandTotal: +grandTotal.toFixed(2)
    };
    
    res.json(breakdown);
  } catch (error) {
    console.error('Error calculating cost:', error);
    res.status(500).json({ error: 'Error calculating cost' });
  }
});

// Get all available options
router.get('/options', async (req, res) => {
  const tables = {
    platforms: 'platforms',
    operatingSystems: 'operating_systems',
    apps: 'apps',
    products: 'products',
    additionalServices: 'additional_services'
  };

  const result = {};

  try {
    await Promise.all(
      Object.keys(tables).map(async (key) => {
        try {
          const queryResult = await db.query(`SELECT * FROM ${tables[key]} ORDER BY name`);
          // Parse prices JSON for each row
          result[key] = queryResult.rows.map(row => {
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
        } catch (err) {
          console.error(`Error fetching ${tables[key]}:`, err);
          result[key] = [];
        }
      })
    );
    res.json(result);
  } catch (error) {
    console.error('Error fetching options:', error);
    res.status(500).json({ error: 'Error fetching options' });
  }
});

module.exports = router;
