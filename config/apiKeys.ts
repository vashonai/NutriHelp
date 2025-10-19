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
  GOOGLE_VISION_API_KEY: GOOGLE_VISION_API_KEY || Constants.expoConfig?.extra?.googleVisionApiKey || 'your_google_vision_api_key_here',
  GOOGLE_VISION_API_URL: 'https://vision.googleapis.com/v1/images:annotate',

  // Nutritionix API
  NUTRITIONIX_APP_ID: NUTRITIONIX_APP_ID || Constants.expoConfig?.extra?.nutritionixAppId || '36da032f',
  NUTRITIONIX_API_KEY: NUTRITIONIX_API_KEY || Constants.expoConfig?.extra?.nutritionixApiKey || 'your_nutritionix_api_key_here',
  NUTRITIONIX_API_URL: 'https://trackapi.nutritionix.com',

  // Supabase Configuration
  SUPABASE_URL: SUPABASE_URL || Constants.expoConfig?.extra?.supabaseUrl || 'https://omkvqlfpzqoauakzhjcc.supabase.co',
  SUPABASE_ANON_KEY: SUPABASE_ANON_KEY || Constants.expoConfig?.extra?.supabaseAnonKey || 'your_supabase_anon_key_here',

  // OpenAI API Configuration
  OPENAI_API_KEY: OPENAI_API_KEY || Constants.expoConfig?.extra?.openaiApiKey || 'your_openai_api_key_here',
};

// API Keys Configuration:
// All API keys are now loaded from environment variables for security.
// Create a .env file in the project root with your actual API keys.
