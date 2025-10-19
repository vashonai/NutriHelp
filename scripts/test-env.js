// Test script to verify environment variables are loaded correctly
const path = require('path');

console.log('🔍 Testing Environment Variables...\n');
console.log('Current working directory:', process.cwd());
console.log('Looking for .env file at:', path.resolve('.env'));

// Load dotenv with explicit path
const result = require('dotenv').config({ path: path.resolve('.env') });

if (result.error) {
  console.log('❌ Error loading .env file:', result.error.message);
} else {
  console.log('✅ .env file loaded successfully');
  console.log('Parsed variables:', Object.keys(result.parsed || {}));
}

console.log('\nAll process.env variables containing API keys:');
console.log('===============================================');

const envKeys = Object.keys(process.env).filter(key => 
  key.includes('API') || key.includes('SUPABASE') || key.includes('GOOGLE') || key.includes('NUTRITIONIX') || key.includes('OPENAI')
);

envKeys.forEach(key => {
  const value = process.env[key];
  const displayValue = value ? `${value.substring(0, 20)}...` : 'undefined';
  console.log(`${key}: ${displayValue}`);
});

console.log('\nTarget API Keys:');
console.log('================');

const API_KEYS = {
  GOOGLE_VISION_API_KEY: process.env.GOOGLE_VISION_API_KEY,
  NUTRITIONIX_APP_ID: process.env.NUTRITIONIX_APP_ID,
  NUTRITIONIX_API_KEY: process.env.NUTRITIONIX_API_KEY,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
};

Object.entries(API_KEYS).forEach(([key, value]) => {
  const status = value ? '✅ Loaded' : '❌ Missing';
  const displayValue = value ? `${value.substring(0, 20)}...` : 'undefined';
  console.log(`${key}: ${status} - ${displayValue}`);
});

console.log('\n🔧 Configuration:');
console.log('================');

if (API_KEYS.SUPABASE_URL && API_KEYS.SUPABASE_ANON_KEY) {
  console.log('✅ Supabase configuration is complete');
} else {
  console.log('❌ Supabase configuration is incomplete');
  console.log('   Make sure your .env file exists and contains SUPABASE_URL and SUPABASE_ANON_KEY');
}

console.log('\n📝 Note: If any values show as "Missing", check your .env file.');
