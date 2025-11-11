const express = require('express');
const router = express.Router();
const XLSX = require('xlsx');
const db = require('../database/db');
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

// Upload Excel file with temporary table approach
router.post('/upload', upload.single('excelFile'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const client = await db.connect();
  
  try {
    await client.query('BEGIN');
    
    const workbook = XLSX.readFile(req.file.path);
    const sheetNames = workbook.SheetNames;

    let processedSheets = [];
    let allDuplicates = [];
    
    // Process sheets sequentially
    for (const sheetName of sheetNames) {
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
        // Create temporary table
        const tempTableName = `${actualTableName}_temp_${Date.now()}`;
        await client.query(`
          CREATE TEMP TABLE ${tempTableName} (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            cost DECIMAL(10, 2) NOT NULL,
            description TEXT,
            billing_period VARCHAR(50) DEFAULT 'month',
            prices TEXT,
            line_number INTEGER
          )
        `);

        const seenNames = new Set();
        const duplicates = [];
        const validItems = [];

        // Process data and identify duplicates within the file
        data.forEach((row, index) => {
          const name = row['Name'] || row['name'] || row['Service'] || row['service'] || row['Platform'] || row['platform'] || row['App'] || row['app'] || row['Product'] || row['product'];
          const cost = parseFloat(row['Cost'] || row['cost'] || row['Price'] || row['price'] || 0);
          const description = row['Description'] || row['description'] || '';
          const billingPeriod = row['Billing Period'] || row['billing_period'] || row['BillingPeriod'] || 'month';
          
          if (!name || isNaN(cost)) {
            return; // Skip invalid rows
          }

          const nameLower = name.toLowerCase();
          const lineNumber = index + 2; // +2 because Excel is 1-indexed and has header
          
          // Check for duplicates within the file
          if (seenNames.has(nameLower)) {
            duplicates.push({ line: lineNumber, name: name, sheet: sheetName });
          } else {
            seenNames.add(nameLower);
            const prices = {
              hour: parseFloat(row['Hour'] || row['hour'] || cost / (24 * 30)) || 0,
              day: parseFloat(row['Day'] || row['day'] || cost / 30) || 0,
              '7days': parseFloat(row['7days'] || row['7 Days'] || row['7days'] || cost * (7/30)) || 0,
              '15days': parseFloat(row['15days'] || row['15 Days'] || row['15days'] || cost * (15/30)) || 0,
              month: parseFloat(row['Month'] || row['month'] || row['Monthly'] || cost) || 0,
              annual: parseFloat(row['Annual'] || row['annual'] || row['Year'] || row['year'] || cost * 12) || 0
            };
            const pricesJson = JSON.stringify(prices);
            validItems.push({ name, cost, description, billingPeriod, pricesJson, lineNumber });
          }
        });

        // Insert valid items into temporary table
        for (const item of validItems) {
          await client.query(
            `INSERT INTO ${tempTableName} (name, cost, description, billing_period, prices, line_number) 
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [item.name, item.cost, item.description, item.billingPeriod, item.pricesJson, item.lineNumber]
          );
        }

        // Check for duplicates against main table
        const duplicateCheck = await client.query(`
          SELECT t.name, t.line_number 
          FROM ${tempTableName} t
          INNER JOIN ${actualTableName} m ON LOWER(t.name) = LOWER(m.name)
        `);

        duplicateCheck.rows.forEach(row => {
          duplicates.push({ 
            line: row.line_number, 
            name: row.name, 
            sheet: sheetName,
            reason: 'Duplicate in existing database'
          });
        });

        // Get items from temp table that are not duplicates
        const itemsToInsert = await client.query(`
          SELECT t.* 
          FROM ${tempTableName} t
          WHERE NOT EXISTS (
            SELECT 1 FROM ${actualTableName} m WHERE LOWER(m.name) = LOWER(t.name)
          )
        `);

        // Clear existing data and insert new items
        await client.query(`DELETE FROM ${actualTableName}`);
        
        // Insert new items from temp table
        for (const item of itemsToInsert.rows) {
          await client.query(
            `INSERT INTO ${actualTableName} (name, cost, description, billing_period, prices) 
             VALUES ($1, $2, $3, $4, $5)`,
            [item.name, item.cost, item.description, item.billing_period, item.prices]
          );
        }

        // Drop temporary table
        await client.query(`DROP TABLE IF EXISTS ${tempTableName}`);

        // Store duplicates
        if (duplicates.length > 0) {
          allDuplicates.push(...duplicates);
        }
        
        processedSheets.push(sheetName);
      }
    }

    await client.query('COMMIT');

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.json({ 
      success: true, 
      message: 'Data uploaded successfully',
      sheets: processedSheets,
      duplicates: allDuplicates
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error processing Excel file:', error);
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ 
      error: 'Error processing Excel file', 
      details: error.message,
      duplicates: allDuplicates || []
    });
  } finally {
    client.release();
  }
});

// Get all pricing data
router.get('/pricing-data', async (req, res) => {
  const tables = ['platforms', 'operating_systems', 'apps', 'products', 'additional_services'];
  const result = {};

  try {
    await Promise.all(
      tables.map(async (table) => {
        try {
          const queryResult = await db.query(`SELECT * FROM ${table} ORDER BY name`);
          result[table] = queryResult.rows;
        } catch (err) {
          console.error(`Error fetching ${table}:`, err);
          result[table] = [];
        }
      })
    );
    res.json(result);
  } catch (error) {
    console.error('Error fetching pricing data:', error);
    res.status(500).json({ error: 'Error fetching pricing data' });
  }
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
router.post('/item', async (req, res) => {
  const { category, name, cost, description, billing_period, tax_type, tax_rate, transaction_type } = req.body;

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
  
  // Tax fields with defaults
  const taxType = tax_type || 'exclusive';
  const taxRate = tax_rate !== undefined ? parseFloat(tax_rate) : 0;
  const transactionType = transaction_type || 'intra';

  try {
    const result = await db.query(
      `INSERT INTO ${tableName} (name, cost, description, billing_period, prices, tax_type, tax_rate, transaction_type) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING id`,
      [name, parsedCost, description || '', req.body.billing_period || 'month', pricesJson, taxType, taxRate, transactionType]
    );
    
    res.json({ 
      success: true, 
      message: 'Item created successfully',
      id: result.rows[0].id
    });
  } catch (error) {
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ error: 'Item with this name already exists' });
    }
    console.error(`Error creating item in ${tableName}:`, error);
    res.status(500).json({ error: 'Error creating item', details: error.message });
  }
});

// Update item
router.put('/item/:category/:id', async (req, res) => {
  const { category, id } = req.params;
  const { name, cost, description, billing_period, tax_type, tax_rate, transaction_type } = req.body;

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
  
  // Tax fields with defaults
  const taxType = tax_type || 'exclusive';
  const taxRate = tax_rate !== undefined ? parseFloat(tax_rate) : 0;
  const transactionType = transaction_type || 'intra';

  try {
    const result = await db.query(
      `UPDATE ${tableName} 
       SET name = $1, cost = $2, description = $3, billing_period = $4, prices = $5, tax_type = $6, tax_rate = $7, transaction_type = $8
       WHERE id = $9`,
      [name, parsedCost, description || '', req.body.billing_period || 'month', pricesJson, taxType, taxRate, transactionType, id]
    );
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    res.json({ 
      success: true, 
      message: 'Item updated successfully' 
    });
  } catch (error) {
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ error: 'Item with this name already exists' });
    }
    console.error(`Error updating item in ${tableName}:`, error);
    res.status(500).json({ error: 'Error updating item', details: error.message });
  }
});

// Delete item
router.delete('/item/:category/:id', async (req, res) => {
  const { category, id } = req.params;

  const tableName = getTableName(category);
  if (!tableName) {
    return res.status(400).json({ error: 'Invalid category' });
  }

  try {
    const result = await db.query(
      `DELETE FROM ${tableName} WHERE id = $1`,
      [id]
    );
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    res.json({ 
      success: true, 
      message: 'Item deleted successfully' 
    });
  } catch (error) {
    console.error(`Error deleting item from ${tableName}:`, error);
    res.status(500).json({ error: 'Error deleting item', details: error.message });
  }
});

// Download sample Excel file
router.get('/download-sample', (req, res) => {
  try {
    const workbook = XLSX.utils.book_new();
    
    // Define sample data for each sheet
    const sheets = [
      {
        name: 'Platforms',
        data: [
          ['Name', 'Cost', 'Description', 'Hour', 'Day', '7days', '15days', 'Month', 'Annual'],
          ['AWS EC2', 75.00, 'Amazon Elastic Compute Cloud', 0.10, 2.50, 17.50, 37.50, 75.00, 900.00],
          ['Hostinger Shared Hosting', 30.00, 'Affordable shared web hosting', 0.04, 1.00, 7.00, 15.00, 30.00, 360.00]
        ]
      },
      {
        name: 'Operating Systems',
        data: [
          ['Name', 'Cost', 'Description', 'Hour', 'Day', '7days', '15days', 'Month', 'Annual'],
          ['Linux Ubuntu 22.04 LTS', 0.00, 'Latest LTS version of Ubuntu', 0.00, 0.00, 0.00, 0.00, 0.00, 0.00],
          ['Windows Server 2022', 45.00, 'Latest Windows Server', 0.06, 1.50, 10.50, 22.50, 45.00, 540.00]
        ]
      },
      {
        name: 'Apps',
        data: [
          ['Name', 'Cost', 'Description', 'Hour', 'Day', '7days', '15days', 'Month', 'Annual'],
          ['WordPress', 0.00, 'Popular CMS', 0.00, 0.00, 0.00, 0.00, 0.00, 0.00],
          ['Docker', 0.00, 'Containerization platform', 0.00, 0.00, 0.00, 0.00, 0.00, 0.00]
        ]
      },
      {
        name: 'Products',
        data: [
          ['Name', 'Cost', 'Description', 'Hour', 'Day', '7days', '15days', 'Month', 'Annual'],
          ['SSL Certificate (Let\'s Encrypt)', 0.00, 'Free SSL certificate', 0.00, 0.00, 0.00, 0.00, 0.00, 0.00],
          ['CDN Service (Cloudflare)', 20.00, 'Content Delivery Network', 0.03, 0.67, 4.67, 10.00, 20.00, 240.00]
        ]
      },
      {
        name: 'Additional Services',
        data: [
          ['Name', 'Cost', 'Description', 'Hour', 'Day', '7days', '15days', 'Month', 'Annual'],
          ['24/7 Technical Support', 50.00, 'Round-the-clock support', 0.07, 1.67, 11.67, 25.00, 50.00, 600.00],
          ['System Monitoring (Basic)', 20.00, 'Basic monitoring service', 0.03, 0.67, 4.67, 10.00, 20.00, 240.00]
        ]
      }
    ];

    // Create worksheets for each sheet
    sheets.forEach(sheet => {
      const worksheet = XLSX.utils.aoa_to_sheet(sheet.data);
      XLSX.utils.book_append_sheet(workbook, worksheet, sheet.name);
    });

    // Generate buffer
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    // Set headers for file download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=pricing_data_sample.xlsx');
    res.send(buffer);
  } catch (error) {
    console.error('Error generating sample file:', error);
    res.status(500).json({ error: 'Error generating sample file', details: error.message });
  }
});

module.exports = router;
