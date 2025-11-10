const express = require('express');
const router = express.Router();
const XLSX = require('xlsx');
const db = require('../database/db');
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

// Upload Excel file
router.post('/upload', upload.single('excelFile'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    const workbook = XLSX.readFile(req.file.path);
    const sheetNames = workbook.SheetNames;

    // Process each sheet
    let processedSheets = [];
    
    sheetNames.forEach(sheetName => {
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);

      // Determine table based on sheet name
      const tableName = sheetName.toLowerCase().replace(/\s+/g, '_');
      
      // Map sheet names to table names
      const tableMap = {
        'platforms': 'platforms',
        'platform': 'platforms',
        'operating_systems': 'operating_systems',
        'operating_system': 'operating_systems',
        'os': 'operating_systems',
        'apps': 'apps',
        'app': 'apps',
        'products': 'products',
        'product': 'products',
        'additional_services': 'additional_services',
        'additional_service': 'additional_services',
        'services': 'additional_services',
        'service': 'additional_services'
      };

      const actualTableName = tableMap[tableName] || tableName;

      if (['platforms', 'operating_systems', 'apps', 'products', 'additional_services'].includes(actualTableName)) {
        // Clear existing data
        db.run(`DELETE FROM ${actualTableName}`, (err) => {
          if (err) {
            console.error(`Error clearing ${actualTableName}:`, err);
            return;
          }

          // Insert new data
          const stmt = db.prepare(`INSERT INTO ${actualTableName} (name, cost, description, billing_period, prices) VALUES (?, ?, ?, ?, ?)`);
          
          data.forEach(row => {
            const name = row['Name'] || row['name'] || row['Service'] || row['service'] || row['Platform'] || row['platform'] || row['App'] || row['app'] || row['Product'] || row['product'];
            const cost = parseFloat(row['Cost'] || row['cost'] || row['Price'] || row['price'] || 0);
            const description = row['Description'] || row['description'] || '';
            const billingPeriod = row['Billing Period'] || row['billing_period'] || row['BillingPeriod'] || 'month';
            
            // Build prices object from row data
            const prices = {
              hour: parseFloat(row['Hour'] || row['hour'] || cost / (24 * 30)) || 0,
              day: parseFloat(row['Day'] || row['day'] || cost / 30) || 0,
              '7days': parseFloat(row['7days'] || row['7 Days'] || row['7days'] || cost * (7/30)) || 0,
              '15days': parseFloat(row['15days'] || row['15 Days'] || row['15days'] || cost * (15/30)) || 0,
              month: parseFloat(row['Month'] || row['month'] || row['Monthly'] || cost) || 0,
              annual: parseFloat(row['Annual'] || row['annual'] || row['Year'] || row['year'] || cost * 12) || 0
            };
            const pricesJson = JSON.stringify(prices);

            if (name && !isNaN(cost)) {
              stmt.run(name, cost, description, billingPeriod, pricesJson);
            }
          });

          stmt.finalize();
        });
        
        processedSheets.push(sheetName);
      }
    });

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.json({ 
      success: true, 
      message: 'Data uploaded successfully',
      sheets: processedSheets 
    });
  } catch (error) {
    console.error('Error processing Excel file:', error);
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Error processing Excel file', details: error.message });
  }
});

// Get all pricing data
router.get('/pricing-data', (req, res) => {
  const tables = ['platforms', 'operating_systems', 'apps', 'products', 'additional_services'];
  const result = {};

  let completed = 0;
  tables.forEach(table => {
    db.all(`SELECT * FROM ${table} ORDER BY name`, (err, rows) => {
      if (err) {
        console.error(`Error fetching ${table}:`, err);
        result[table] = [];
      } else {
        result[table] = rows;
      }
      completed++;
      if (completed === tables.length) {
        res.json(result);
      }
    });
  });
});

// Helper function to get table name
const getTableName = (category) => {
  const tableMap = {
    'platforms': 'platforms',
    'operatingSystems': 'operating_systems',
    'apps': 'apps',
    'products': 'products',
    'additionalServices': 'additional_services'
  };
  return tableMap[category] || null;
};

// Create new item
router.post('/item', (req, res) => {
  const { category, name, cost, description, billing_period } = req.body;

  if (!category || !name || cost === undefined) {
    return res.status(400).json({ error: 'Category, name, and cost are required' });
  }

  const tableName = getTableName(category);
  if (!tableName) {
    return res.status(400).json({ error: 'Invalid category' });
  }

  const parsedCost = parseFloat(cost);
  if (isNaN(parsedCost)) {
    return res.status(400).json({ error: 'Cost must be a valid number' });
  }

  // Prepare prices JSON
  const prices = req.body.prices || {};
  const pricesJson = JSON.stringify(prices);

  db.run(
    `INSERT INTO ${tableName} (name, cost, description, billing_period, prices) VALUES (?, ?, ?, ?, ?)`,
    [name, parsedCost, description || '', req.body.billing_period || 'month', pricesJson],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint')) {
          return res.status(400).json({ error: 'Item with this name already exists' });
        }
        console.error(`Error creating item in ${tableName}:`, err);
        return res.status(500).json({ error: 'Error creating item', details: err.message });
      }
      res.json({ 
        success: true, 
        message: 'Item created successfully',
        id: this.lastID 
      });
    }
  );
});

// Update item
router.put('/item/:category/:id', (req, res) => {
  const { category, id } = req.params;
  const { name, cost, description, billing_period } = req.body;

  const tableName = getTableName(category);
  if (!tableName) {
    return res.status(400).json({ error: 'Invalid category' });
  }

  if (!name || cost === undefined) {
    return res.status(400).json({ error: 'Name and cost are required' });
  }

  const parsedCost = parseFloat(cost);
  if (isNaN(parsedCost)) {
    return res.status(400).json({ error: 'Cost must be a valid number' });
  }

  // Prepare prices JSON
  const prices = req.body.prices || {};
  const pricesJson = JSON.stringify(prices);

  db.run(
    `UPDATE ${tableName} SET name = ?, cost = ?, description = ?, billing_period = ?, prices = ? WHERE id = ?`,
    [name, parsedCost, description || '', req.body.billing_period || 'month', pricesJson, id],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint')) {
          return res.status(400).json({ error: 'Item with this name already exists' });
        }
        console.error(`Error updating item in ${tableName}:`, err);
        return res.status(500).json({ error: 'Error updating item', details: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Item not found' });
      }
      res.json({ 
        success: true, 
        message: 'Item updated successfully' 
      });
    }
  );
});

// Delete item
router.delete('/item/:category/:id', (req, res) => {
  const { category, id } = req.params;

  const tableName = getTableName(category);
  if (!tableName) {
    return res.status(400).json({ error: 'Invalid category' });
  }

  db.run(
    `DELETE FROM ${tableName} WHERE id = ?`,
    [id],
    function(err) {
      if (err) {
        console.error(`Error deleting item from ${tableName}:`, err);
        return res.status(500).json({ error: 'Error deleting item', details: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Item not found' });
      }
      res.json({ 
        success: true, 
        message: 'Item deleted successfully' 
      });
    }
  );
});

module.exports = router;

