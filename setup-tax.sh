#!/bin/bash
set -e

echo "=== Setting Up GST Tax Implementation ==="
echo ""

# Step 1: Reseed database with tax settings
echo "1. Reseeding database with GST tax settings..."
cd /root/cost/CostEstimator/backend
node reseed-with-tax.js

# Step 2: Rebuild frontend
echo ""
echo "2. Rebuilding frontend..."
cd /root/cost/CostEstimator/frontend
npm run build

# Step 3: Restart server
echo ""
echo "3. Restarting server..."
cd /root/cost/CostEstimator/backend
pkill -f "node server.js" 2>/dev/null || true
sleep 2
PORT=4000 HOST=0.0.0.0 nohup npm start >/tmp/cost_app.log 2>&1 &
sleep 5

echo ""
echo "=== Setup Complete ==="
echo "✅ Database reseeded with tax settings"
echo "✅ Frontend rebuilt"
echo "✅ Server restarted"
echo ""
echo "🌐 Access: http://38.242.248.213:4000"
echo ""
echo "To see GST tax:"
echo "1. Select items (e.g., AWS EC2, AWS S3)"
echo "2. Check the header - you'll see tax breakdown"
echo "3. Tax breakdown shows: Non-Taxable, Taxable, CGST, SGST, Grand Total"

