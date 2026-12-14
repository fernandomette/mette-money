// Configuração do ESLint (formato "flat config", padrão do ESLint 9).
// Usa as regras recomendadas pelo Expo: https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Pastas geradas automaticamente: não são código nosso.
    ignores: ['dist/*', 'web-build/*', '.expo/*', 'coverage/*'],
  },
]);
