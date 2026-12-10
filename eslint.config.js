const expoConfig = require('eslint-config-expo/flat');

module.exports = [{ ignores: ['src/locales/*/messages.ts'] }, ...expoConfig];
