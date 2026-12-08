const { getDefaultConfig } = require("expo/metro-config");

/** Always use 8082 — Expo defaults to 8081 which breaks phone connections. */
const METRO_PORT = 8082;

const config = getDefaultConfig(__dirname);

config.server = {
  ...config.server,
  port: METRO_PORT,
};

module.exports = config;
