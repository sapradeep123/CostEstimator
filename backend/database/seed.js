const pool = require('./db');

// Initialize tables before seeding
const initializeTables = async () => {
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
    console.error('Error initializing tables:', error);
    throw error;
  }
};

// Sample data to insert
const sampleData = {
  platforms: [
    { name: 'AWS EC2', cost: 75.00, description: 'Amazon Elastic Compute Cloud - Scalable cloud computing capacity', billing_period: 'month', prices: { hour: 0.10, day: 2.50, '7days': 17.50, '15days': 37.50, month: 75.00, annual: 900.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'AWS S3', cost: 25.00, description: 'Amazon Simple Storage Service - Object storage for data backup and archival', billing_period: 'month', prices: { hour: 0.03, day: 0.83, '7days': 5.83, '15days': 12.50, month: 25.00, annual: 300.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Hostinger Shared Hosting', cost: 30.00, description: 'Affordable shared web hosting with cPanel and free SSL', billing_period: 'month', prices: { hour: 0.04, day: 1.00, '7days': 7.00, '15days': 15.00, month: 30.00, annual: 360.00 }, tax_type: 'inclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Hostinger VPS', cost: 60.00, description: 'Virtual Private Server with full root access and dedicated resources', billing_period: 'month', prices: { hour: 0.08, day: 2.00, '7days': 14.00, '15days': 30.00, month: 60.00, annual: 720.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'inter' },
    { name: 'DigitalOcean Droplets', cost: 40.00, description: 'Simple cloud infrastructure with predictable pricing', billing_period: 'month', prices: { hour: 0.06, day: 1.33, '7days': 9.33, '15days': 20.00, month: 40.00, annual: 480.00 }, tax_type: 'exclusive', tax_rate: 0, transaction_type: 'intra' },
    { name: 'Azure Virtual Machines', cost: 80.00, description: 'Microsoft Azure compute service with Windows and Linux support', billing_period: 'month', prices: { hour: 0.11, day: 2.67, '7days': 18.67, '15days': 40.00, month: 80.00, annual: 960.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Google Cloud Platform', cost: 70.00, description: 'Google Cloud infrastructure with global network and advanced security', billing_period: 'month', prices: { hour: 0.10, day: 2.33, '7days': 16.33, '15days': 35.00, month: 70.00, annual: 840.00 }, tax_type: 'inclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Linode', cost: 45.00, description: 'High-performance SSD cloud servers with 99.99% uptime SLA', billing_period: 'month', prices: { hour: 0.06, day: 1.50, '7days': 10.50, '15days': 22.50, month: 45.00, annual: 540.00 }, tax_type: 'exclusive', tax_rate: 12.00, transaction_type: 'intra' },
    { name: 'Vultr', cost: 35.00, description: 'High-performance cloud compute instances with global locations', billing_period: 'month', prices: { hour: 0.05, day: 1.17, '7days': 8.17, '15days': 17.50, month: 35.00, annual: 420.00 }, tax_type: 'exclusive', tax_rate: 0, transaction_type: 'intra' },
    { name: 'Heroku', cost: 50.00, description: 'Platform as a Service for deploying and managing applications', billing_period: 'month', prices: { hour: 0.07, day: 1.67, '7days': 11.67, '15days': 25.00, month: 50.00, annual: 600.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' }
  ],
  operating_systems: [
    { name: 'Linux Ubuntu 22.04 LTS', cost: 0.00, description: 'Latest LTS version of Ubuntu with long-term support and security updates', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 }, tax_type: 'exclusive', tax_rate: 0, transaction_type: 'intra' },
    { name: 'Linux Ubuntu 20.04 LTS', cost: 0.00, description: 'Stable Ubuntu LTS release with extended support until 2025', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 }, tax_type: 'exclusive', tax_rate: 0, transaction_type: 'intra' },
    { name: 'Windows Server 2022', cost: 45.00, description: 'Latest Windows Server with enhanced security and hybrid cloud capabilities', billing_period: 'month', prices: { hour: 0.06, day: 1.50, '7days': 10.50, '15days': 22.50, month: 45.00, annual: 540.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Windows Server 2019', cost: 35.00, description: 'Windows Server with support for containers and microservices', billing_period: 'month', prices: { hour: 0.05, day: 1.17, '7days': 8.17, '15days': 17.50, month: 35.00, annual: 420.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'CentOS 8', cost: 0.00, description: 'Enterprise Linux distribution based on Red Hat Enterprise Linux', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Debian 11', cost: 0.00, description: 'Stable and reliable Linux distribution with extensive package repository', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Red Hat Enterprise Linux', cost: 50.00, description: 'Enterprise-grade Linux with commercial support and certifications', billing_period: 'month', prices: { hour: 0.07, day: 1.67, '7days': 11.67, '15days': 25.00, month: 50.00, annual: 600.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'SUSE Linux Enterprise', cost: 40.00, description: 'Enterprise Linux with advanced security and compliance features', billing_period: 'month', prices: { hour: 0.06, day: 1.33, '7days': 9.33, '15days': 20.00, month: 40.00, annual: 480.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'AlmaLinux 9', cost: 0.00, description: 'Community-driven RHEL alternative with 1:1 binary compatibility', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Rocky Linux 9', cost: 0.00, description: 'Enterprise Linux distribution designed to be a downstream build of RHEL', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } }
  ],
  apps: [
    { name: 'WordPress', cost: 0.00, description: 'Popular open-source content management system for websites and blogs', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Docker', cost: 0.00, description: 'Containerization platform for developing, shipping, and running applications', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Kubernetes', cost: 0.00, description: 'Container orchestration system for automating deployment and scaling', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Node.js', cost: 0.00, description: 'JavaScript runtime built on Chrome V8 engine for server-side applications', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'MySQL Database', cost: 0.00, description: 'Open-source relational database management system', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'PostgreSQL', cost: 0.00, description: 'Advanced open-source relational database with extensibility and SQL compliance', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'MongoDB', cost: 0.00, description: 'NoSQL document database for modern applications', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Redis', cost: 0.00, description: 'In-memory data structure store used as database, cache, and message broker', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Nginx', cost: 0.00, description: 'High-performance web server and reverse proxy server', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Apache HTTP Server', cost: 0.00, description: 'Most widely used web server software with modular architecture', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Git', cost: 0.00, description: 'Distributed version control system for tracking changes in source code', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Jenkins', cost: 0.00, description: 'Open-source automation server for continuous integration and delivery', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'Elasticsearch', cost: 0.00, description: 'Distributed search and analytics engine for all types of data', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'RabbitMQ', cost: 0.00, description: 'Message broker software that implements Advanced Message Queuing Protocol', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } }
  ],
  products: [
    { name: 'SSL Certificate (Let\'s Encrypt)', cost: 0.00, description: 'Free SSL/TLS certificate for secure HTTPS connections', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 0.00, annual: 0.00 } },
    { name: 'SSL Certificate (Wildcard)', cost: 50.00, description: 'Wildcard SSL certificate securing unlimited subdomains', billing_period: 'month', prices: { hour: 0.07, day: 1.67, '7days': 11.67, '15days': 25.00, month: 50.00, annual: 600.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'SSL Certificate (Extended Validation)', cost: 150.00, description: 'EV SSL with highest level of trust and validation', billing_period: 'month', prices: { hour: 0.21, day: 5.00, '7days': 35.00, '15days': 75.00, month: 150.00, annual: 1800.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'CDN Service (Cloudflare)', cost: 20.00, description: 'Content Delivery Network with DDoS protection and global acceleration', billing_period: 'month', prices: { hour: 0.03, day: 0.67, '7days': 4.67, '15days': 10.00, month: 20.00, annual: 240.00 }, tax_type: 'inclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'CDN Service (AWS CloudFront)', cost: 25.00, description: 'Fast content delivery network integrated with AWS services', billing_period: 'month', prices: { hour: 0.03, day: 0.83, '7days': 5.83, '15days': 12.50, month: 25.00, annual: 300.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'inter' },
    { name: 'Backup Service (Daily)', cost: 15.00, description: 'Automated daily backups with 30-day retention period', billing_period: 'month', prices: { hour: 0.02, day: 0.50, '7days': 3.50, '15days': 7.50, month: 15.00, annual: 180.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Backup Service (Real-time)', cost: 35.00, description: 'Continuous real-time backup with point-in-time recovery', billing_period: 'month', prices: { hour: 0.05, day: 1.17, '7days': 8.17, '15days': 17.50, month: 35.00, annual: 420.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Domain Name Registration', cost: 12.00, description: 'Annual domain registration with DNS management', billing_period: 'month', prices: { hour: 0.00, day: 0.00, '7days': 0.00, '15days': 0.00, month: 1.00, annual: 12.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Email Hosting (Basic)', cost: 5.00, description: 'Email hosting with 5GB storage and webmail access', billing_period: 'month', prices: { hour: 0.01, day: 0.17, '7days': 1.17, '15days': 2.50, month: 5.00, annual: 60.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Email Hosting (Business)', cost: 15.00, description: 'Business email with 50GB storage, calendar, and collaboration tools', billing_period: 'month', prices: { hour: 0.02, day: 0.50, '7days': 3.50, '15days': 7.50, month: 15.00, annual: 180.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Firewall Protection', cost: 30.00, description: 'Advanced firewall with intrusion detection and prevention', billing_period: 'month', prices: { hour: 0.04, day: 1.00, '7days': 7.00, '15days': 15.00, month: 30.00, annual: 360.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'DDoS Protection', cost: 40.00, description: 'Distributed Denial of Service protection with traffic filtering', billing_period: 'month', prices: { hour: 0.06, day: 1.33, '7days': 9.33, '15days': 20.00, month: 40.00, annual: 480.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'VPN Service', cost: 10.00, description: 'Virtual Private Network for secure remote access', billing_period: 'month', prices: { hour: 0.01, day: 0.33, '7days': 2.33, '15days': 5.00, month: 10.00, annual: 120.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Load Balancer', cost: 45.00, description: 'Application load balancer for distributing traffic across servers', billing_period: 'month', prices: { hour: 0.06, day: 1.50, '7days': 10.50, '15days': 22.50, month: 45.00, annual: 540.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' }
  ],
  additional_services: [
    { name: '24/7 Technical Support', cost: 50.00, description: 'Round-the-clock technical support with guaranteed response time', billing_period: 'month', prices: { hour: 0.07, day: 1.67, '7days': 11.67, '15days': 25.00, month: 50.00, annual: 600.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Priority Support', cost: 75.00, description: 'Priority support with dedicated account manager and faster response', billing_period: 'month', prices: { hour: 0.10, day: 2.50, '7days': 17.50, '15days': 37.50, month: 75.00, annual: 900.00 }, tax_type: 'inclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'System Monitoring (Basic)', cost: 20.00, description: 'Basic monitoring with uptime checks and email alerts', billing_period: 'month', prices: { hour: 0.03, day: 0.67, '7days': 4.67, '15days': 10.00, month: 20.00, annual: 240.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'System Monitoring (Advanced)', cost: 45.00, description: 'Advanced monitoring with metrics, logs, and custom dashboards', billing_period: 'month', prices: { hour: 0.06, day: 1.50, '7days': 10.50, '15days': 22.50, month: 45.00, annual: 540.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Load Balancing Service', cost: 40.00, description: 'Traffic distribution across multiple servers for high availability', billing_period: 'month', prices: { hour: 0.06, day: 1.33, '7days': 9.33, '15days': 20.00, month: 40.00, annual: 480.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Auto Scaling', cost: 35.00, description: 'Automatic scaling of resources based on demand and traffic patterns', billing_period: 'month', prices: { hour: 0.05, day: 1.17, '7days': 8.17, '15days': 17.50, month: 35.00, annual: 420.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Disaster Recovery', cost: 60.00, description: 'Comprehensive disaster recovery plan with automated failover', billing_period: 'month', prices: { hour: 0.08, day: 2.00, '7days': 14.00, '15days': 30.00, month: 60.00, annual: 720.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Security Audit', cost: 80.00, description: 'Regular security audits and vulnerability assessments', billing_period: 'month', prices: { hour: 0.11, day: 2.67, '7days': 18.67, '15days': 40.00, month: 80.00, annual: 960.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Performance Optimization', cost: 55.00, description: 'Performance tuning and optimization services', billing_period: 'month', prices: { hour: 0.08, day: 1.83, '7days': 12.83, '15days': 27.50, month: 55.00, annual: 660.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Migration Service', cost: 100.00, description: 'Assisted migration from existing infrastructure to new platform', billing_period: 'month', prices: { hour: 0.14, day: 3.33, '7days': 23.33, '15days': 50.00, month: 100.00, annual: 1200.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Compliance Management', cost: 90.00, description: 'Help with GDPR, HIPAA, and other compliance requirements', billing_period: 'month', prices: { hour: 0.13, day: 3.00, '7days': 21.00, '15days': 45.00, month: 90.00, annual: 1080.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Training & Documentation', cost: 40.00, description: 'Team training sessions and comprehensive documentation', billing_period: 'month', prices: { hour: 0.06, day: 1.33, '7days': 9.33, '15days': 20.00, month: 40.00, annual: 480.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Custom Development', cost: 120.00, description: 'Custom application development and integration services', billing_period: 'month', prices: { hour: 0.17, day: 4.00, '7days': 28.00, '15days': 60.00, month: 120.00, annual: 1440.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' },
    { name: 'Consulting Services', cost: 150.00, description: 'Expert consulting for architecture design and best practices', billing_period: 'month', prices: { hour: 0.21, day: 5.00, '7days': 35.00, '15days': 75.00, month: 150.00, annual: 1800.00 }, tax_type: 'exclusive', tax_rate: 18.00, transaction_type: 'intra' }
  ]
};

// Function to seed database with sample data
const seedDatabase = async () => {
  try {
    // Initialize tables first
    await initializeTables();
    
    const tables = ['platforms', 'operating_systems', 'apps', 'products', 'additional_services'];
    
    for (const table of tables) {
      const tableName = table === 'additional_services' ? 'additional_services' : table;
      const data = sampleData[table];
      
      for (const item of data) {
        const pricesJson = JSON.stringify(item.prices);
        const taxType = item.tax_type || 'exclusive';
        const taxRate = item.tax_rate !== undefined ? item.tax_rate : 0;
        const transactionType = item.transaction_type || 'intra';
        
        await pool.query(
          `INSERT INTO ${tableName} (name, cost, description, billing_period, prices, tax_type, tax_rate, transaction_type) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
           ON CONFLICT (name) DO UPDATE SET
             cost = EXCLUDED.cost,
             description = EXCLUDED.description,
             billing_period = EXCLUDED.billing_period,
             prices = EXCLUDED.prices,
             tax_type = EXCLUDED.tax_type,
             tax_rate = EXCLUDED.tax_rate,
             transaction_type = EXCLUDED.transaction_type`,
          [item.name, item.cost, item.description, item.billing_period, pricesJson, taxType, taxRate, transactionType]
        );
      }
      console.log(`✓ Seeded ${table} with ${data.length} items`);
    }
    
    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleData };

