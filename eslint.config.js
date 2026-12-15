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
  {
    // Dinheiro nunca em ponto flutuante (spec seção 4, card #11). Nestes arquivos o lint barra as
    // ferramentas típicas de conta com number decimal; use bigint de centavos (`@/domain/money`).
    files: ['src/domain/money/**/*.ts', 'src/components/ui/currency-field.tsx'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'parseFloat', message: 'Dinheiro não usa float: leia os dígitos com BigInt.' },
        { name: 'parseInt', message: 'Use BigInt para centavos.' },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'Math', message: 'Dinheiro não usa Math (float): arredonde com bigint.' },
        { object: 'Number', property: 'parseFloat', message: 'Dinheiro não usa float.' },
        { property: 'toFixed', message: 'Use formatMoney/formatAmount.' },
        { property: 'toLocaleString', message: 'Use formatMoney/formatAmount.' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.name='Number']",
          message: 'Não converta dinheiro para number: mantenha bigint de centavos.',
        },
      ],
    },
  },
]);
