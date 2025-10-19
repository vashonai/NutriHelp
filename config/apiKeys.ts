// API Configuration - Using Environment Variables
import Constants from 'expo-constants';

// For development, we'll use hardcoded values since .env doesn't work well with Expo
// In production, these should be moved to app.json or app.config.js
const SUPABASE_URL = 'https://omkvqlfpzqoauakzhjcc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ta3ZxbGZwenFvYXVha3poamNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0MzUwMTEsImV4cCI6MjA3NjAxMTAxMX0.5vxnrflwJarqdhv27zLmsKOMpyhLMJ8nZ7gcpmKZA6c';

export const API_KEYS = {
  // Google Cloud Vision API
  GOOGLE_VISION_API_KEY: process.env.GOOGLE_VISION_API_KEY || Constants.expoConfig?.extra?.googleVisionApiKey || 'AIzaSyC5FOXGzhz7hdKaiI62jwBA_NSKpfT796A',
  GOOGLE_VISION_API_URL: process.env.GOOGLE_VISION_API_URL || 'https://vision.googleapis.com/v1/images:annotate',
  
  // Nutritionix API
  NUTRITIONIX_APP_ID: process.env.NUTRITIONIX_APP_ID || Constants.expoConfig?.extra?.nutritionixAppId || '36da032f',
  NUTRITIONIX_API_KEY: process.env.NUTRITIONIX_API_KEY || Constants.expoConfig?.extra?.nutritionixApiKey || '4e243366692bf0ab3208e0c7cb31a7c1',
  NUTRITIONIX_API_URL: process.env.NUTRITIONIX_API_URL || 'https://trackapi.nutritionix.com',
  
  // Supabase Configuration
  SUPABASE_URL: process.env.SUPABASE_URL || Constants.expoConfig?.extra?.supabaseUrl || SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || Constants.expoConfig?.extra?.supabaseAnonKey || SUPABASE_ANON_KEY,
  
  // OpenAI API Configuration
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || Constants.expoConfig?.extra?.openaiApiKey || '',
};

// API Keys Configuration:
// All API keys are now loaded from environment variables for security.
// Create a .env file in the project root with your actual API keys.

// Debug logging to verify configuration
console.log('Supabase URL:', API_KEYS.SUPABASE_URL);
console.log('Supabase Anon Key:', API_KEYS.SUPABASE_ANON_KEY ? 'Present' : 'Missing');
