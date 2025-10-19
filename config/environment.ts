// Environment configuration
import { API_KEYS } from './apiKeys';

export interface EnvironmentConfig {
  openai: {
    apiKey: string;
    model: string;
    maxTokens: number;
    temperature: number;
  };
  google: {
    visionApiKey: string;
  };
  nutritionix: {
    appId: string;
    apiKey: string;
  };
  supabase: {
    url: string;
    anonKey: string;
  };
}

export const config: EnvironmentConfig = {
  openai: {
    apiKey: API_KEYS.OPENAI_API_KEY,
    model: 'gpt-3.5-turbo',
    maxTokens: 1000,
    temperature: 0.7,
  },
  google: {
    visionApiKey: API_KEYS.GOOGLE_VISION_API_KEY,
  },
  nutritionix: {
    appId: API_KEYS.NUTRITIONIX_APP_ID,
    apiKey: API_KEYS.NUTRITIONIX_API_KEY,
  },
  supabase: {
    url: API_KEYS.SUPABASE_URL,
    anonKey: API_KEYS.SUPABASE_ANON_KEY,
  },
};

export function validateEnvironment(): boolean {
  const errors: string[] = [];

  if (!config.openai.apiKey) {
    errors.push('OpenAI API key is missing');
  }

  if (!config.google.visionApiKey) {
    errors.push('Google Vision API key is missing');
  }

  if (!config.nutritionix.appId || !config.nutritionix.apiKey) {
    errors.push('Nutritionix API credentials are missing');
  }

  if (!config.supabase.url || !config.supabase.anonKey) {
    errors.push('Supabase configuration is missing');
  }

  if (errors.length > 0) {
    console.warn('Environment validation warnings:', errors);
    return false;
  }

  return true;
}

// Validate on module load
validateEnvironment();
