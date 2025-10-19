const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Force Metro to resolve modules from this project's node_modules
config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, 'node_modules'),
];

// Ensure proper resolution of dependencies
config.resolver.disableHierarchicalLookup = true;

// Clear any external project roots
config.watchFolders = [__dirname];

// Reset cache on startup
config.resetCache = true;

module.exports = config;
