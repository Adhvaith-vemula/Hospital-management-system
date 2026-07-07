// Default Expo Metro config. Expo resolves the "@/*" path alias from tsconfig.json
// automatically, so no extra resolver setup is needed here.
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

module.exports = config;
