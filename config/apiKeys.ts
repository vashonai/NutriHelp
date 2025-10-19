// API Configuration - Using Environment Variables
import Constants from 'expo-constants';
import {
  GOOGLE_VISION_API_KEY,
  NUTRITIONIX_APP_ID,
  NUTRITIONIX_API_KEY,
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  OPENAI_API_KEY,
} from '@env';

export const API_KEYS = {
  // Google Cloud Vision API
  GOOGLE_VISION_API_KEY: GOOGLE_VISION_API_KEY || Constants.expoConfig?.extra?.googleVisionApiKey || '',
  GOOGLE_VISION_API_URL: 'https://vision.googleapis.com/v1/images:annotate',

  // Nutritionix API
  NUTRITIONIX_APP_ID: NUTRITIONIX_APP_ID || Constants.expoConfig?.extra?.nutritionixAppId || '',
  NUTRITIONIX_API_KEY: NUTRITIONIX_API_KEY || Constants.expoConfig?.extra?.nutritionixApiKey || '',
  NUTRITIONIX_API_URL: 'https://trackapi.nutritionix.com',

  // Supabase Configuration
  SUPABASE_URL: SUPABASE_URL || Constants.expoConfig?.extra?.supabaseUrl || '',
  SUPABASE_ANON_KEY: SUPABASE_ANON_KEY || Constants.expoConfig?.extra?.supabaseAnonKey || '',

  // OpenAI API Configuration
  OPENAI_API_KEY: OPENAI_API_KEY || Constants.expoConfig?.extra?.openaiApiKey || '',
};

// API Keys Configuration:
// All API keys are now loaded from environment variables for security.
// Create a .env file in the project root with your actual API keys.
