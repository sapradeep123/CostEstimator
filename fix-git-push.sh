#!/bin/bash
set -e

echo "=== Fixing Git Push Authentication ==="
echo ""

cd /root/cost/CostEstimator

# Check current remote
echo "Current remote URL:"
git remote -v
echo ""

# Option 1: Switch to SSH (if SSH keys are available)
if [ -f ~/.ssh/id_rsa.pub ] || [ -f ~/.ssh/id_ed25519.pub ]; then
    echo "SSH keys found. Switching remote to SSH..."
    git remote set-url origin git@github.com:sapradeep123/CostEstimator.git
    echo "✅ Remote URL updated to SSH"
    echo ""
    echo "Try pushing again:"
    echo "  git push"
    echo ""
    echo "If it still fails, you may need to add your SSH key to GitHub:"
    echo "  1. Copy your public key: cat ~/.ssh/id_rsa.pub (or id_ed25519.pub)"
    echo "  2. Add it to GitHub: Settings > SSH and GPG keys > New SSH key"
    exit 0
fi

# Option 2: Use Personal Access Token
echo "No SSH keys found. You have two options:"
echo ""
echo "OPTION 1: Use SSH (Recommended)"
echo "  1. Generate SSH key: ssh-keygen -t ed25519 -C 'your_email@example.com'"
echo "  2. Add to GitHub: Settings > SSH and GPG keys"
echo "  3. Update remote: git remote set-url origin git@github.com:sapradeep123/CostEstimator.git"
echo "  4. Push: git push"
echo ""
echo "OPTION 2: Use Personal Access Token (HTTPS)"
echo "  1. Create token: GitHub > Settings > Developer settings > Personal access tokens > Tokens (classic)"
echo "  2. Generate new token with 'repo' scope"
echo "  3. Update remote URL to include token:"
echo "     git remote set-url origin https://YOUR_TOKEN@github.com/sapradeep123/CostEstimator.git"
echo "  4. Or use credential helper:"
echo "     git config --global credential.helper store"
echo "     (then enter token when prompted)"
echo ""
echo "OPTION 3: Use GitHub CLI"
echo "  1. Install: apt-get install gh"
echo "  2. Login: gh auth login"
echo "  3. Push: git push"
echo ""

# Check if user wants to switch to SSH URL anyway
read -p "Do you want to switch remote to SSH URL now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    git remote set-url origin git@github.com:sapradeep123/CostEstimator.git
    echo "✅ Remote URL updated to SSH"
    echo "Make sure your SSH key is added to GitHub before pushing"
fi

