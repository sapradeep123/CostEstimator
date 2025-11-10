const { Pool } = require('pg');

// PostgreSQL connection configuration
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'cost_estimator',
  password: process.env.DB_PASSWORD || 'postgres',
  port: parseInt(process.env.DB_PORT || '5432', 10),
});

// Test connection
pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Initialize database tables
const initializeDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS platforms (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        cost DECIMAL(10, 2) NOT NULL,
        description TEXT,
        billing_period VARCHAR(50) DEFAULT 'month',
        prices TEXT
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS operating_systems (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        cost DECIMAL(10, 2) NOT NULL,
        description TEXT,
        billing_period VARCHAR(50) DEFAULT 'month',
        prices TEXT
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS apps (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        cost DECIMAL(10, 2) NOT NULL,
        description TEXT,
        billing_period VARCHAR(50) DEFAULT 'month',
        prices TEXT
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        cost DECIMAL(10, 2) NOT NULL,
        description TEXT,
        billing_period VARCHAR(50) DEFAULT 'month',
        prices TEXT
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS additional_services (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        cost DECIMAL(10, 2) NOT NULL,
        description TEXT,
        billing_period VARCHAR(50) DEFAULT 'month',
        prices TEXT
      )
    `);

    console.log('Database tables initialized successfully');
  } catch (error) {
    // Ignore errors if tables already exist
    if (error.code !== '42P07' && error.code !== '23505') {
      console.error('Error initializing database:', error);
    }
  }
};

// Initialize on module load (non-blocking)
initializeDatabase();

module.exports = pool;
