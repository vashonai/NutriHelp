#!/bin/bash

# Script to remove sensitive data from git history
# This script will help clean the git history to remove API keys

echo "🧹 Cleaning git history to remove sensitive data..."

# Remove the file from git history
echo "Removing config/apiKeys.ts from git history..."
git filter-branch --force --index-filter \
  'git rm --cached --ignore-unmatch config/apiKeys.ts' \
  --prune-empty --tag-name-filter cat -- --all

# Force garbage collection to remove the data completely
echo "Running garbage collection..."
git for-each-ref --format="delete %(refname)" refs/original | git update-ref --stdin
git reflog expire --expire=now --all
git gc --prune=now

echo "✅ Git history cleaned! The sensitive data has been removed."
echo ""
echo "⚠️  IMPORTANT: If you've already pushed to a remote repository, you'll need to:"
echo "   1. Force push to overwrite the remote history: git push --force-with-lease"
echo "   2. Or create a new repository and push the cleaned history"
echo ""
echo "Next steps:"
echo "   1. Create a .env file with your actual API keys"
echo "   2. Test that the app still works with environment variables"
echo "   3. Commit and push the cleaned version"
