# Deployment Guide

## Server Deployment Instructions

### Prerequisites
- Node.js installed on server
- PostgreSQL installed and running on server
- Git installed on server

### Step 1: Clone Repository on Server

```bash
git clone https://github.com/sapradeep123/CostEstimator.git
cd CostEstimator
```

### Step 2: Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp env.example .env
```

4. Edit `.env` with your server configuration:
```env
PORT=5000
HOST=0.0.0.0
DB_USER=postgres
DB_HOST=localhost
DB_NAME=cost_estimator
DB_PASSWORD=your_postgres_password
DB_PORT=5432
```

5. Create database:
```bash
node database/create-db.js
```

6. Seed sample data:
```bash
npm run seed
```

7. Start backend server (using PM2 for production):
```bash
# Install PM2 globally
npm install -g pm2

# Start server with PM2
pm2 start server.js --name cost-estimator-backend

# Save PM2 configuration
pm2 save
pm2 startup
```

### Step 3: Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp env.example .env
```

4. Edit `.env` with your server IP:
```env
REACT_APP_API_URL=http://YOUR_SERVER_IP:5000/api
```

5. Build for production:
```bash
npm run build
```

6. Serve the build (using serve or nginx):
```bash
# Option 1: Using serve
npm install -g serve
serve -s build -l 3000

# Option 2: Using PM2 with serve
pm2 serve build 3000 --name cost-estimator-frontend --spa
```

### Step 4: Configure Firewall

Open ports on your server:
```bash
# Ubuntu/Debian
sudo ufw allow 3000/tcp
sudo ufw allow 5000/tcp

# CentOS/RHEL
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --permanent --add-port=5000/tcp
sudo firewall-cmd --reload
```

### Step 5: Using Nginx (Recommended for Production)

1. Install Nginx:
```bash
sudo apt-get install nginx
```

2. Create Nginx configuration:
```nginx
# /etc/nginx/sites-available/cost-estimator
server {
    listen 80;
    server_name YOUR_SERVER_IP_OR_DOMAIN;

    # Frontend
    location / {
        root /path/to/CostEstimator/frontend/build;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

3. Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/cost-estimator /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Local Development

For local development, use the default configurations:

### Backend
- Default: `http://localhost:5000`
- No `.env` file needed (uses defaults)

### Frontend
- Default: `http://localhost:3000`
- API URL: `http://localhost:5000/api` (default in config.js)

## Environment Variables Summary

### Backend (.env)
- `PORT` - Backend server port (default: 5000)
- `HOST` - Backend server host (default: 0.0.0.0 for all interfaces)
- `DB_USER` - PostgreSQL username (default: postgres)
- `DB_HOST` - PostgreSQL host (default: localhost)
- `DB_NAME` - Database name (default: cost_estimator)
- `DB_PASSWORD` - PostgreSQL password (default: postgres)
- `DB_PORT` - PostgreSQL port (default: 5432)

### Frontend (.env)
- `REACT_APP_API_URL` - Backend API URL (default: http://localhost:5000/api)

## Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Verify database exists: `psql -U postgres -l`
- Check environment variables in `.env`

### Frontend can't connect to backend
- Verify backend is running: `curl http://localhost:5000/api/health`
- Check `REACT_APP_API_URL` in frontend `.env`
- Ensure firewall allows port 5000

### Database connection errors
- Verify PostgreSQL is running
- Check database credentials in backend `.env`
- Ensure database `cost_estimator` exists

