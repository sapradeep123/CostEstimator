const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Initialize database
require('./database/db');

// Routes
app.use('/api/admin', require('./routes/admin'));
app.use('/api/calculator', require('./routes/calculator'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Cost Estimator API is running' });
});

// Serve frontend static files
const frontendBuildPath = path.join(__dirname, '..', 'frontend', 'build');
if (fs.existsSync(frontendBuildPath)) {
  console.log('Serving frontend from:', frontendBuildPath);
  app.use(express.static(frontendBuildPath));
  
  // Handle React routing - return all requests to React app
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendBuildPath, 'index.html'));
  });
} else {
  console.warn('Frontend build not found at:', frontendBuildPath);
  console.warn('Run: cd frontend && npm run build');
}

const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`Server is running on ${HOST}:${PORT}`);
  console.log(`API available at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}/api`);
});

