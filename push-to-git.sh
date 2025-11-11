#!/bin/bash
set -e

echo "=== Pushing GST Tax Implementation to Git ==="
echo ""

cd /root/cost/CostEstimator

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "❌ Git repository not initialized"
    echo "Run: git init"
    exit 1
fi

# Check git status
echo "1. Checking git status..."
git status --short

# Add all changes
echo ""
echo "2. Adding all changes..."
git add -A

# Show what will be committed
echo ""
echo "3. Files to be committed:"
git status --short

# Commit
echo ""
echo "4. Committing changes..."
git commit -m "Add GST tax implementation with inclusive/exclusive tax support

- Added tax_type, tax_rate, and transaction_type columns to all database tables
- Implemented GST calculation utility (CGST+SGST for intra-state, IGST for inter-state)
- Updated calculator API to include tax breakdown in response
- Added tax breakdown display in frontend calculator (Non-Taxable, Taxable, CGST, SGST, IGST, Grand Total)
- Updated admin panel to allow setting tax configuration for items
- Updated seed script with tax settings for sample data
- Added reseed script to populate database with tax-enabled items
- Updated frontend config to use correct API URL
- Consolidated all documentation into README.md"

# Check if remote exists
if git remote | grep -q "origin"; then
    echo ""
    echo "5. Pushing to remote..."
    git push
    echo ""
    echo "✅ Changes pushed successfully!"
else
    echo ""
    echo "⚠️  No remote repository configured"
    echo "To add remote: git remote add origin <your-repo-url>"
    echo "Then push: git push -u origin main"
fi

