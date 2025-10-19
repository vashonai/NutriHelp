# Security Setup Guide

## Issue Resolved
GitHub's push protection detected an OpenAI API key in your repository and blocked the push. This guide will help you resolve this issue securely.

## What Was Done
1. ✅ Removed hardcoded API keys from `config/apiKeys.ts`
2. ✅ Set up environment variable handling
3. ✅ Updated `.gitignore` to exclude `.env` files
4. ✅ Updated README with proper setup instructions

## Next Steps

### 1. Clean Git History (Required)
Run one of these scripts to remove the sensitive data from git history:

**Windows PowerShell:**
```powershell
.\scripts\clean-history.ps1
```

**Linux/Mac:**
```bash
chmod +x scripts/clean-history.sh
./scripts/clean-history.sh
```

### 2. Create Environment File
You'll need to create a `.env` file manually with your actual API keys. Here's the format:

```bash
# Google Cloud Vision API
GOOGLE_VISION_API_KEY=your_google_vision_api_key_here

# Nutritionix API
NUTRITIONIX_APP_ID=your_nutritionix_app_id_here
NUTRITIONIX_API_KEY=your_nutritionix_api_key_here

# Supabase Configuration
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here

# OpenAI API Configuration
OPENAI_API_KEY=your_openai_api_key_here
```

**Note**: You'll need to replace the placeholder values with your actual API keys. The original API keys from your project have been removed from the tracked files for security.

### 3. Test the Application
```bash
npm start
```

Verify that the app loads without errors and the API keys are being read from environment variables.

### 4. Commit and Push
```bash
git add .
git commit -m "feat: implement secure environment variable handling for API keys"
git push --force-with-lease origin working
```

## Important Notes
- The `.env` file is now properly ignored by git
- API keys are loaded from environment variables at runtime
- The app will fallback to empty strings if environment variables are not set
- Never commit `.env` files to version control

## If You Still Get Push Protection Errors
1. Make sure you've run the git history cleaning script
2. Try force pushing: `git push --force-with-lease`
3. If the issue persists, you may need to create a new repository and push the cleaned version

## Security Best Practices
- Rotate your API keys regularly
- Use different API keys for development and production
- Consider using a secrets management service for production deployments
- Never share API keys in screenshots, logs, or documentation
