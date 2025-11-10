# Platform Maintenance Cost Estimator

A full-stack web application for estimating platform maintenance costs (AWS, Hostinger, etc.) with admin capabilities to upload pricing data via Excel files.

## Features

- **Multi-category Selection**: Choose from Platforms, Operating Systems, Apps, Products, and Additional Services
- **Per-Category Billing Periods**: Set different billing periods for each category (e.g., Platforms: Monthly, OS: 15 Days)
- **Real-time Cost Calculation**: See cost breakdown and total as you select services
- **Admin Panel**: Upload Excel files to update pricing data with duplicate detection
- **View Rate Cards**: View detailed pricing information for each service
- **Responsive Design**: Modern, beautiful UI that works on all devices
- **PostgreSQL Database**: Robust database for storing pricing information

## Project Structure

```
CostEstimator/
├── backend/          # Node.js/Express backend
│   ├── server.js
│   ├── routes/
│   ├── database/
│   └── middleware/
└── frontend/         # React frontend
    ├── src/
    └── public/
```

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd CostEstimator
```

### 2. Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (create `.env` file):
```bash
# Copy example file
cp .env.example .env

# Edit .env with your configuration
# For local development, defaults are fine
# For server deployment, update with your server IP and database credentials
```

4. Create the database:
```bash
node database/create-db.js
```

5. Seed sample data:
```bash
npm run seed
```

6. Start the server:
```bash
npm start
```

The backend will run on `http://localhost:5000` (or your configured HOST:PORT)

### 3. Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (create `.env` file):
```bash
# For local development
REACT_APP_API_URL=http://localhost:5000/api

# For production/server deployment, use your server IP
# REACT_APP_API_URL=http://YOUR_SERVER_IP:5000/api
```

4. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Server Deployment

### Environment Variables

#### Backend (.env)
```env
PORT=5000
HOST=0.0.0.0
DB_USER=postgres
DB_HOST=localhost
DB_NAME=cost_estimator
DB_PASSWORD=postgres
DB_PORT=5432
```

#### Frontend (.env)
```env
REACT_APP_API_URL=http://YOUR_SERVER_IP:5000/api
```

### Production Build

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Serve the built files using a web server (nginx, Apache, or serve):
```bash
# Using serve
npm install -g serve
serve -s build -l 3000
```

## Excel File Format

When uploading pricing data via the Admin Panel, create an Excel file with the following structure:

### Sheet Names:
- `Platforms` (or `Platform`)
- `Operating Systems` (or `OS`)
- `Apps` (or `App`)
- `Products` (or `Product`)
- `Additional Services` (or `Services`)

### Column Headers:
- `Name` - Service name (required)
- `Cost` - Base price in dollars (required)
- `Description` - Optional description
- `Hour`, `Day`, `7days`, `15days`, `Month`, `Annual` - Optional pricing for each billing period

### Example:

| Name | Cost | Description | Hour | Day | 7days | 15days | Month | Annual |
|------|------|-------------|------|-----|-------|--------|-------|--------|
| AWS EC2 | 75.00 | Amazon Web Services | 0.10 | 2.50 | 17.50 | 37.50 | 75.00 | 900.00 |
| Hostinger | 30.00 | Hostinger Hosting | 0.04 | 1.00 | 7.00 | 15.00 | 30.00 | 360.00 |

## API Endpoints

### Calculator
- `GET /api/calculator/options` - Get all available options
- `POST /api/calculator/calculate` - Calculate cost based on selections

### Admin
- `GET /api/admin/pricing-data` - Get all current pricing data
- `POST /api/admin/upload` - Upload Excel file with pricing data (uses temporary tables for duplicate checking)
- `GET /api/admin/download-sample` - Download sample Excel file
- `POST /api/admin/item` - Create new item
- `PUT /api/admin/item/:category/:id` - Update item
- `DELETE /api/admin/item/:category/:id` - Delete item

## Technologies Used

- **Backend**: Node.js, Express, PostgreSQL, Multer, XLSX
- **Frontend**: React, Axios
- **Database**: PostgreSQL

## Database Features

- **Temporary Tables**: Excel uploads use temporary tables to check for duplicates before inserting into main tables
- **Duplicate Detection**: Identifies duplicates both within the uploaded file and against existing database records
- **Transaction Safety**: All uploads use database transactions (BEGIN/COMMIT/ROLLBACK)
- **No Hardcoded Data**: All data comes from the database

## Default Sample Data

The application comes with comprehensive sample data:
- **Platforms**: 10 items (AWS EC2, S3, Hostinger, DigitalOcean, Azure, GCP, Linode, Vultr, Heroku)
- **Operating Systems**: 10 items (Ubuntu, Windows Server, CentOS, Debian, RHEL, SUSE, AlmaLinux, Rocky Linux)
- **Apps**: 14 items (WordPress, Docker, Kubernetes, Node.js, MySQL, PostgreSQL, MongoDB, Redis, Nginx, Apache, Git, Jenkins, Elasticsearch, RabbitMQ)
- **Products**: 14 items (SSL Certificates, CDN Services, Backup Services, Domain Registration, Email Hosting, Firewall, DDoS Protection, VPN, Load Balancer)
- **Additional Services**: 14 items (Support, Monitoring, Load Balancing, Auto Scaling, Disaster Recovery, Security Audit, Performance Optimization, Migration, Compliance, Training, Custom Development, Consulting)

## License

MIT
