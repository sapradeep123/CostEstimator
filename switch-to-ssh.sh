#!/bin/bash
set -e

echo "=== Switching Git Remote to SSH ==="
echo ""

cd /root/cost/CostEstimator

# Switch remote URL to SSH
git remote set-url origin git@github.com:sapradeep123/CostEstimator.git

echo "✅ Remote URL updated to SSH"
echo ""
echo "Current remote:"
git remote -v
echo ""

# Check for SSH keys
if [ -f ~/.ssh/id_rsa.pub ]; then
    echo "✅ SSH key found: ~/.ssh/id_rsa.pub"
    echo ""
    echo "Your public SSH key:"
    cat ~/.ssh/id_rsa.pub
    echo ""
    echo "Make sure this key is added to your GitHub account:"
    echo "  GitHub > Settings > SSH and GPG keys > New SSH key"
elif [ -f ~/.ssh/id_ed25519.pub ]; then
    echo "✅ SSH key found: ~/.ssh/id_ed25519.pub"
    echo ""
    echo "Your public SSH key:"
    cat ~/.ssh/id_ed25519.pub
    echo ""
    echo "Make sure this key is added to your GitHub account:"
    echo "  GitHub > Settings > SSH and GPG keys > New SSH key"
else
    echo "⚠️  No SSH key found. Generating one..."
    echo ""
    read -p "Enter your GitHub email: " github_email
    if [ -z "$github_email" ]; then
        echo "Email not provided. Exiting."
        exit 1
    fi
    ssh-keygen -t ed25519 -C "$github_email" -f ~/.ssh/id_ed25519 -N ""
    echo ""
    echo "✅ SSH key generated!"
    echo ""
    echo "Your public SSH key:"
    cat ~/.ssh/id_ed25519.pub
    echo ""
    echo "📋 Copy the key above and add it to GitHub:"
    echo "  1. Go to: https://github.com/settings/ssh/new"
    echo "  2. Paste the key above"
    echo "  3. Click 'Add SSH key'"
    echo ""
    read -p "Press Enter after you've added the key to GitHub..."
fi

echo ""
echo "Testing SSH connection..."
if ssh -T git@github.com 2>&1 | grep -q "successfully authenticated"; then
    echo "✅ SSH authentication successful!"
    echo ""
    echo "Now you can push:"
    echo "  git push"
else
    echo "⚠️  SSH connection test failed. Make sure:"
    echo "  1. Your SSH key is added to GitHub"
    echo "  2. You have write access to sapradeep123/CostEstimator"
    echo ""
    echo "You can still try pushing: git push"
fi

