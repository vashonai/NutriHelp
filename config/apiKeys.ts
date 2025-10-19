// API Configuration - Using Environment Variables
import Constants from 'expo-constants';

export const API_KEYS = {
  // Google Cloud Vision API
  GOOGLE_VISION_API_KEY: process.env.GOOGLE_VISION_API_KEY || Constants.expoConfig?.extra?.googleVisionApiKey || '',
  GOOGLE_VISION_API_URL: process.env.GOOGLE_VISION_API_URL || 'https://vision.googleapis.com/v1/images:annotate',
  
  // Nutritionix API
  NUTRITIONIX_APP_ID: process.env.NUTRITIONIX_APP_ID || Constants.expoConfig?.extra?.nutritionixAppId || '',
  NUTRITIONIX_API_KEY: process.env.NUTRITIONIX_API_KEY || Constants.expoConfig?.extra?.nutritionixApiKey || '',
  NUTRITIONIX_API_URL: process.env.NUTRITIONIX_API_URL || 'https://trackapi.nutritionix.com',
  
  // Supabase Configuration
  SUPABASE_URL: process.env.SUPABASE_URL || Constants.expoConfig?.extra?.supabaseUrl || '',
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || Constants.expoConfig?.extra?.supabaseAnonKey || '',
  
  // OpenAI API Configuration
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || Constants.expoConfig?.extra?.openaiApiKey || '',
};

// API Keys Configuration:
// All API keys are now loaded from environment variables for security.
// Create a .env file in the project root with your actual API keys.
