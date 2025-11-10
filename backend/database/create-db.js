const { Client } = require('pg');

// Create database if it doesn't exist
const createDatabase = async () => {
  // Connect to postgres database to create our database
  const adminClient = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432', 10),
  });

  try {
    await adminClient.connect();
    
    // Check if database exists
    const result = await adminClient.query(
      "SELECT 1 FROM pg_database WHERE datname = 'cost_estimator'"
    );

    if (result.rows.length === 0) {
      // Create database
      await adminClient.query('CREATE DATABASE cost_estimator');
      console.log('Database "cost_estimator" created successfully');
    } else {
      console.log('Database "cost_estimator" already exists');
    }

    await adminClient.end();
  } catch (error) {
    console.error('Error creating database:', error);
    process.exit(1);
  }
};

createDatabase();

