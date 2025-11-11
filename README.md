# Platform Maintenance Cost Estimator

A full-stack web application for estimating platform maintenance costs (AWS, Hostinger, etc.) with admin capabilities to upload pricing data via Excel files and GST tax calculation.

## Features

- **Multi-category Selection**: Choose from Platforms, Operating Systems, Apps, Products, and Additional Services
- **Per-Category Billing Periods**: Set different billing periods for each category (e.g., Platforms: Monthly, OS: 15 Days)
- **Real-time Cost Calculation**: See cost breakdown and total as you select services
- **GST Tax Calculation**: Support for Inclusive and Exclusive tax with CGST+SGST (intra-state) or IGST (inter-state)
- **Tax Breakdown Display**: Shows non-taxable, taxable amounts, CGST, SGST, IGST, and Grand Total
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
│   ├── utils/
│   └── middleware/
└── frontend/         # React frontend
    ├── src/
    └── public/
```

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Quick Start

### 1. Setup GST Tax (One-Time Setup)

Run this script to reseed database, rebuild frontend, and restart server:

```bash
cd /root/cost/CostEstimator
chmod +x setup-tax.sh
./setup-tax.sh
```

Or manually:

**Step 1: Reseed Database with Tax Settings**
```bash
cd /root/cost/CostEstimator/backend
node reseed-with-tax.js
```

This will:
- Clear all existing data
- Reseed with items that have various tax settings:
  - **Exclusive Tax** (18%): AWS EC2, AWS S3, Azure, Heroku, Windows Server
  - **Inclusive Tax** (18%): Hostinger Shared Hosting, Google Cloud Platform, Priority Support
  - **Inter-State IGST** (18%): Hostinger VPS, AWS CloudFront
  - **Different Rates**: Linode (12%), some items with 0% tax

**Step 2: Rebuild Frontend**
```bash
cd /root/cost/CostEstimator/frontend
npm run build
```

**Step 3: Restart Server**
```bash
cd /root/cost/CostEstimator/backend
pkill -f "node server.js"
PORT=4000 HOST=0.0.0.0 nohup npm start >/tmp/cost_app.log 2>&1 &
```

### 2. Start the Server (If Not Already Running)

```bash
cd /root/cost/CostEstimator/backend
PORT=4000 HOST=0.0.0.0 npm start
```

Or run in background:
```bash
cd /root/cost/CostEstimator/backend
PORT=4000 HOST=0.0.0.0 nohup npm start >/tmp/cost_app.log 2>&1 &
```

### 3. Access the Application

- Frontend: http://38.242.248.213:4000
- API Health: http://38.242.248.213:4000/api/health

## GST Tax Implementation

### Database Level Implementation

Tax is fully implemented at the database level:

- **Tax Columns**: All item tables have `tax_type`, `tax_rate`, and `transaction_type` columns
- **Automatic Schema**: Tax columns are added automatically when server starts
- **Per-Item Configuration**: Each item stores its own tax settings in the database
- **Calculation**: GST is calculated based on database values

### Tax Configuration

- **Tax Type**: 
  - `exclusive` - Tax added on top of base price (default)
  - `inclusive` - Tax included in the price
- **Tax Rate**: Percentage (0-100, default: 0)
- **Transaction Type**:
  - `intra` - Intra-state (CGST + SGST, default)
  - `inter` - Inter-state (IGST)

### Tax Calculation Examples

**Inclusive Tax (18% Intra-State):**
- Price: ₹1,180 (inclusive)
- Base: ₹1,000
- CGST: ₹90, SGST: ₹90
- Total: ₹1,180

**Exclusive Tax (18% Intra-State):**
- Price: ₹1,000 (exclusive)
- Base: ₹1,000
- CGST: ₹90, SGST: ₹90
- Total: ₹1,180

**Inter-State (18% IGST):**
- Price: ₹1,000 (exclusive)
- Base: ₹1,000
- IGST: ₹180
- Total: ₹1,180

## Setup Instructions

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (create `.env` file):
```bash
PORT=4000
HOST=0.0.0.0
DB_USER=postgres
DB_HOST=localhost
DB_NAME=cost_estimator
DB_PASSWORD=postgres
DB_PORT=5432
```

4. Create the database:
```bash
sudo -u postgres psql -c "CREATE DATABASE cost_estimator;"
```

5. Start the server:
```bash
npm start
```

The backend will run on `http://0.0.0.0:4000` (or your configured HOST:PORT)

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (create `.env` file):
```bash
REACT_APP_API_URL=http://38.242.248.213:4000/api
```

4. Build for production:
```bash
npm run build
```

The frontend is served by the backend at the root path.

## Server Deployment

### Start Server

```bash
cd /root/cost/CostEstimator/backend
PORT=4000 HOST=0.0.0.0 nohup npm start >/tmp/cost_app.log 2>&1 &
```

### Check Server Status

```bash
# Check if running
ps aux | grep "node server.js"

# Check port
ss -tuln | grep ':4000'

# Check logs
tail -f /tmp/cost_app.log

# Test API
curl http://localhost:4000/api/health
```

### Firewall Configuration

```bash
# Allow port 4000
ufw allow 4000/tcp
```

## Troubleshooting

### Server Not Starting
- Check PostgreSQL is running: `systemctl status postgresql`
- Check logs: `tail -50 /tmp/cost_app.log`
- Verify database connection

### Connection Refused
- Restart server: `pkill -f "node server.js" && cd backend && PORT=4000 HOST=0.0.0.0 npm start &`
- Check firewall: `ufw status | grep 4000`
- Verify port is listening: `ss -tuln | grep ':4000'`

### Database Issues
- Server automatically adds tax columns on startup
- Check logs for "Database tables initialized successfully"
- Verify database exists: `sudo -u postgres psql -l | grep cost_estimator`

## API Endpoints

### Calculator
- `GET /api/calculator/options` - Get all available options
- `POST /api/calculator/calculate` - Calculate cost with tax breakdown

### Admin
- `GET /api/admin/pricing-data` - Get all current pricing data
- `POST /api/admin/upload` - Upload Excel file with pricing data
- `POST /api/admin/item` - Create new item (with tax settings)
- `PUT /api/admin/item/:category/:id` - Update item (with tax settings)
- `DELETE /api/admin/item/:category/:id` - Delete item

## Technologies Used

- **Backend**: Node.js, Express, PostgreSQL, Multer, XLSX
- **Frontend**: React, Axios
- **Database**: PostgreSQL

## License

MIT
