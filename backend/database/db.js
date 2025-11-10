const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'pricing.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Platforms table (AWS, Hostinger, etc.)
  db.run(`CREATE TABLE IF NOT EXISTS platforms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    cost REAL NOT NULL,
    description TEXT,
    billing_period TEXT DEFAULT 'month',
    prices TEXT
  )`);

  // Operating Systems table
  db.run(`CREATE TABLE IF NOT EXISTS operating_systems (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    cost REAL NOT NULL,
    description TEXT,
    billing_period TEXT DEFAULT 'month',
    prices TEXT
  )`);

  // Apps table
  db.run(`CREATE TABLE IF NOT EXISTS apps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    cost REAL NOT NULL,
    description TEXT,
    billing_period TEXT DEFAULT 'month',
    prices TEXT
  )`);

  // Products table
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    cost REAL NOT NULL,
    description TEXT,
    billing_period TEXT DEFAULT 'month',
    prices TEXT
  )`);

  // Additional services table
  db.run(`CREATE TABLE IF NOT EXISTS additional_services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    cost REAL NOT NULL,
    description TEXT,
    billing_period TEXT DEFAULT 'month',
    prices TEXT
  )`);

  // Add prices column to existing tables if it doesn't exist
  const tables = ['platforms', 'operating_systems', 'apps', 'products', 'additional_services'];
  tables.forEach(table => {
    db.run(`ALTER TABLE ${table} ADD COLUMN prices TEXT`, (err) => {
      // Ignore error if column already exists
      if (err && !err.message.includes('duplicate column')) {
        console.error(`Error adding prices to ${table}:`, err);
      }
    });
  });

  // Insert comprehensive sample data
  db.run(`INSERT OR IGNORE INTO platforms (name, cost, description, billing_period) VALUES 
    ('AWS EC2', 75.00, 'Amazon Elastic Compute Cloud - Scalable cloud computing capacity', 'month'),
    ('AWS S3', 25.00, 'Amazon Simple Storage Service - Object storage for data backup and archival', 'month'),
    ('Hostinger Shared Hosting', 30.00, 'Affordable shared web hosting with cPanel and free SSL', 'month'),
    ('Hostinger VPS', 60.00, 'Virtual Private Server with full root access and dedicated resources', 'month'),
    ('DigitalOcean Droplets', 40.00, 'Simple cloud infrastructure with predictable pricing', 'month'),
    ('Azure Virtual Machines', 80.00, 'Microsoft Azure compute service with Windows and Linux support', 'month'),
    ('Google Cloud Platform', 70.00, 'Google Cloud infrastructure with global network and advanced security', 'month'),
    ('Linode', 45.00, 'High-performance SSD cloud servers with 99.99% uptime SLA', 'month'),
    ('Vultr', 35.00, 'High-performance cloud compute instances with global locations', 'month'),
    ('Heroku', 50.00, 'Platform as a Service for deploying and managing applications', 'month')`);

  db.run(`INSERT OR IGNORE INTO operating_systems (name, cost, description) VALUES 
    ('Linux Ubuntu 22.04 LTS', 0.00, 'Latest LTS version of Ubuntu with long-term support and security updates'),
    ('Linux Ubuntu 20.04 LTS', 0.00, 'Stable Ubuntu LTS release with extended support until 2025'),
    ('Windows Server 2022', 45.00, 'Latest Windows Server with enhanced security and hybrid cloud capabilities'),
    ('Windows Server 2019', 35.00, 'Windows Server with support for containers and microservices'),
    ('CentOS 8', 0.00, 'Enterprise Linux distribution based on Red Hat Enterprise Linux'),
    ('Debian 11', 0.00, 'Stable and reliable Linux distribution with extensive package repository'),
    ('Red Hat Enterprise Linux', 50.00, 'Enterprise-grade Linux with commercial support and certifications'),
    ('SUSE Linux Enterprise', 40.00, 'Enterprise Linux with advanced security and compliance features'),
    ('AlmaLinux 9', 0.00, 'Community-driven RHEL alternative with 1:1 binary compatibility'),
    ('Rocky Linux 9', 0.00, 'Enterprise Linux distribution designed to be a downstream build of RHEL')`);

  db.run(`INSERT OR IGNORE INTO apps (name, cost, description) VALUES 
    ('WordPress', 0.00, 'Popular open-source content management system for websites and blogs'),
    ('Docker', 0.00, 'Containerization platform for developing, shipping, and running applications'),
    ('Kubernetes', 0.00, 'Container orchestration system for automating deployment and scaling'),
    ('Node.js', 0.00, 'JavaScript runtime built on Chrome V8 engine for server-side applications'),
    ('MySQL Database', 0.00, 'Open-source relational database management system'),
    ('PostgreSQL', 0.00, 'Advanced open-source relational database with extensibility and SQL compliance'),
    ('MongoDB', 0.00, 'NoSQL document database for modern applications'),
    ('Redis', 0.00, 'In-memory data structure store used as database, cache, and message broker'),
    ('Nginx', 0.00, 'High-performance web server and reverse proxy server'),
    ('Apache HTTP Server', 0.00, 'Most widely used web server software with modular architecture'),
    ('Git', 0.00, 'Distributed version control system for tracking changes in source code'),
    ('Jenkins', 0.00, 'Open-source automation server for continuous integration and delivery'),
    ('Elasticsearch', 0.00, 'Distributed search and analytics engine for all types of data'),
    ('RabbitMQ', 0.00, 'Message broker software that implements Advanced Message Queuing Protocol')`);

  db.run(`INSERT OR IGNORE INTO products (name, cost, description) VALUES 
    ('SSL Certificate (Let''s Encrypt)', 0.00, 'Free SSL/TLS certificate for secure HTTPS connections'),
    ('SSL Certificate (Wildcard)', 50.00, 'Wildcard SSL certificate securing unlimited subdomains'),
    ('SSL Certificate (Extended Validation)', 150.00, 'EV SSL with highest level of trust and validation'),
    ('CDN Service (Cloudflare)', 20.00, 'Content Delivery Network with DDoS protection and global acceleration'),
    ('CDN Service (AWS CloudFront)', 25.00, 'Fast content delivery network integrated with AWS services'),
    ('Backup Service (Daily)', 15.00, 'Automated daily backups with 30-day retention period'),
    ('Backup Service (Real-time)', 35.00, 'Continuous real-time backup with point-in-time recovery'),
    ('Domain Name Registration', 12.00, 'Annual domain registration with DNS management'),
    ('Email Hosting (Basic)', 5.00, 'Email hosting with 5GB storage and webmail access'),
    ('Email Hosting (Business)', 15.00, 'Business email with 50GB storage, calendar, and collaboration tools'),
    ('Firewall Protection', 30.00, 'Advanced firewall with intrusion detection and prevention'),
    ('DDoS Protection', 40.00, 'Distributed Denial of Service protection with traffic filtering'),
    ('VPN Service', 10.00, 'Virtual Private Network for secure remote access'),
    ('Load Balancer', 45.00, 'Application load balancer for distributing traffic across servers')`);

  db.run(`INSERT OR IGNORE INTO additional_services (name, cost, description) VALUES 
    ('24/7 Technical Support', 50.00, 'Round-the-clock technical support with guaranteed response time'),
    ('Priority Support', 75.00, 'Priority support with dedicated account manager and faster response'),
    ('System Monitoring (Basic)', 20.00, 'Basic monitoring with uptime checks and email alerts'),
    ('System Monitoring (Advanced)', 45.00, 'Advanced monitoring with metrics, logs, and custom dashboards'),
    ('Load Balancing Service', 40.00, 'Traffic distribution across multiple servers for high availability'),
    ('Auto Scaling', 35.00, 'Automatic scaling of resources based on demand and traffic patterns'),
    ('Disaster Recovery', 60.00, 'Comprehensive disaster recovery plan with automated failover'),
    ('Security Audit', 80.00, 'Regular security audits and vulnerability assessments'),
    ('Performance Optimization', 55.00, 'Performance tuning and optimization services'),
    ('Migration Service', 100.00, 'Assisted migration from existing infrastructure to new platform'),
    ('Compliance Management', 90.00, 'Help with GDPR, HIPAA, and other compliance requirements'),
    ('Training & Documentation', 40.00, 'Team training sessions and comprehensive documentation'),
    ('Custom Development', 120.00, 'Custom application development and integration services'),
    ('Consulting Services', 150.00, 'Expert consulting for architecture design and best practices')`);
});

module.exports = db;

