# Platform Maintenance Cost Estimator

A full-stack web application for estimating platform maintenance costs (AWS, Hostinger, etc.) with admin capabilities to upload pricing data via Excel files.

## Features

- **Multi-category Selection**: Choose from Platforms, Operating Systems, Apps, Products, and Additional Services
- **Real-time Cost Calculation**: See cost breakdown and total as you select services
- **Admin Panel**: Upload Excel files to update pricing data
- **Responsive Design**: Modern, beautiful UI that works on all devices
- **SQLite Database**: Lightweight database for storing pricing information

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

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Excel File Format

When uploading pricing data via the Admin Panel, create an Excel file with the following structure:

### Sheet Names:
- `Platforms` (or `Platform`)
- `Operating Systems` (or `OS`)
- `Apps` (or `App`)
- `Products` (or `Product`)
- `Additional Services` (or `Services`)

### Column Headers:
- `Name` - Service name
- `Cost` - Price in dollars
- `Description` - Optional description

### Example:

| Name | Cost | Description |
|------|------|-------------|
| AWS | 50.00 | Amazon Web Services |
| Hostinger | 30.00 | Hostinger Hosting |

## API Endpoints

### Calculator
- `GET /api/calculator/options` - Get all available options
- `POST /api/calculator/calculate` - Calculate cost based on selections

### Admin
- `GET /api/admin/pricing-data` - Get all current pricing data
- `POST /api/admin/upload` - Upload Excel file with pricing data

## Technologies Used

- **Backend**: Node.js, Express, SQLite3, Multer, XLSX
- **Frontend**: React, Axios
- **Database**: SQLite

## Default Sample Data

The application comes with sample data for testing:
- Platforms: AWS, Hostinger, DigitalOcean, Azure
- Operating Systems: Linux Ubuntu, Windows Server, CentOS
- Apps: WordPress, Docker, Node.js, MySQL
- Products: SSL Certificate, CDN Service, Backup Service
- Additional Services: 24/7 Support, Monitoring, Load Balancing

