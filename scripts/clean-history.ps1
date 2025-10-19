# PowerShell script to remove sensitive data from git history
# This script will help clean the git history to remove API keys

Write-Host "🧹 Cleaning git history to remove sensitive data..." -ForegroundColor Yellow

# Check if we're in a git repository
if (-not (Test-Path ".git")) {
    Write-Host "❌ Error: Not in a git repository!" -ForegroundColor Red
    exit 1
}

# Remove the file from git history
Write-Host "Removing config/apiKeys.ts from git history..." -ForegroundColor Cyan
git filter-branch --force --index-filter 'git rm --cached --ignore-unmatch config/apiKeys.ts' --prune-empty --tag-name-filter cat -- --all

if ($LASTEXITCODE -eq 0) {
    # Force garbage collection to remove the data completely
    Write-Host "Running garbage collection..." -ForegroundColor Cyan
    git for-each-ref --format="delete %(refname)" refs/original | git update-ref --stdin
    git reflog expire --expire=now --all
    git gc --prune=now
    
    Write-Host "✅ Git history cleaned! The sensitive data has been removed." -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: If you've already pushed to a remote repository, you'll need to:" -ForegroundColor Yellow
    Write-Host "   1. Force push to overwrite the remote history: git push --force-with-lease" -ForegroundColor White
    Write-Host "   2. Or create a new repository and push the cleaned history" -ForegroundColor White
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "   1. Create a .env file with your actual API keys" -ForegroundColor White
    Write-Host "   2. Test that the app still works with environment variables" -ForegroundColor White
    Write-Host "   3. Commit and push the cleaned version" -ForegroundColor White
} else {
    Write-Host "❌ Error occurred while cleaning git history" -ForegroundColor Red
    exit 1
}
