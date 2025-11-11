#!/bin/bash
set -e

echo "=== Push to Git using Personal Access Token ==="
echo ""
echo "This script will help you push using a GitHub Personal Access Token"
echo ""

cd /root/cost/CostEstimator

echo "To create a Personal Access Token:"
echo "  1. Go to: https://github.com/settings/tokens"
echo "  2. Click 'Generate new token' > 'Generate new token (classic)'"
echo "  3. Give it a name (e.g., 'CostEstimator Push')"
echo "  4. Select scope: 'repo' (full control of private repositories)"
echo "  5. Click 'Generate token'"
echo "  6. Copy the token (you won't see it again!)"
echo ""

read -p "Enter your GitHub Personal Access Token: " -s token
echo ""

if [ -z "$token" ]; then
    echo "❌ Token not provided. Exiting."
    exit 1
fi

# Update remote URL with token
git remote set-url origin https://${token}@github.com/sapradeep123/CostEstimator.git

echo "✅ Remote URL updated with token"
echo ""

# Try to push
echo "Pushing to remote..."
if git push; then
    echo ""
    echo "✅ Successfully pushed to GitHub!"
    echo ""
    echo "⚠️  Security Note: Your token is now in the git config."
    echo "   Consider using SSH or credential helper for better security."
    echo "   To remove token from URL: git remote set-url origin https://github.com/sapradeep123/CostEstimator.git"
else
    echo ""
    echo "❌ Push failed. Check:"
    echo "  1. Token has 'repo' scope"
    echo "  2. You have write access to sapradeep123/CostEstimator"
    echo "  3. Token is valid and not expired"
fi

