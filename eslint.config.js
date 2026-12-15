// Configuração do ESLint (formato "flat config", padrão do ESLint 9).
// Usa as regras recomendadas pelo Expo: https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

// Card #18: variáveis EXPO_PUBLIC_* só em `src/services/config.ts`, que recusa chave privilegiada.
// Constantes de build do próprio Expo (ex.: `process.env.EXPO_OS`) continuam liberadas.
const envAccessRule = [
  {
    selector:
      "MemberExpression[object.object.name='process'][object.property.name='env'][property.name=/^EXPO_PUBLIC_/]",
    message: 'Leia EXPO_PUBLIC_* só por src/services/config.ts (card #18).',
  },
  {
    selector: "MemberExpression[object.object.name='process'][object.property.name='env'][computed=true]",
    message: 'process.env[nome] não funciona no Expo e esconde o que é lido. Use src/services/config.ts.',
  },
];

// Card #18: cliente Supabase só em `src/services/supabase/`.
const supabaseImportRule = {
  group: ['@supabase/*'],
  message: 'O Supabase só é usado em src/services/supabase/ (card #18).',
};

module.exports = defineConfig([
  expoConfig,
  {
    // Pastas geradas automaticamente: não são código nosso.
    ignores: ['dist/*', 'web-build/*', '.expo/*', 'coverage/*'],
  },
  {
    // Camadas e segredos (card #18). Em todo o código do app:
    // - só `src/services/config.ts` lê variáveis de ambiente (e só as EXPO_PUBLIC_*, que são públicas);
    // - só `src/services/supabase/` importa o cliente Supabase.
    // Assim, uma chave privilegiada não tem por onde entrar no app sem passar pela checagem do config.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/services/config.ts', 'src/services/supabase/**'],
    rules: {
      'no-restricted-syntax': ['error', ...envAccessRule],
      'no-restricted-imports': ['error', { patterns: [supabaseImportRule] }],
    },
  },
  {
    // Domínio puro (card #18): regras de negócio testáveis sem interface, sem Supabase e sem Expo.
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            supabaseImportRule,
            {
              group: [
                'react',
                'react-dom',
                'react-native',
                'react-native-*',
                'expo',
                'expo-*',
                '@expo/*',
                '@tanstack/*',
                'zustand',
                'zustand/*',
                '@/app/*',
                '@/components',
                '@/components/*',
                '@/hooks/*',
                '@/services',
                '@/services/*',
                '@/state/*',
                '@/theme',
                '@/theme/*',
                '@/features/*',
                '@/fixtures',
                '@/fixtures/*',
              ],
              message: 'src/domain é regra pura: sem React, Expo, Supabase, estado ou telas (card #18).',
            },
          ],
        },
      ],
    },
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
        // Repetida aqui porque este bloco substitui a lista de `no-restricted-syntax` acima.
        ...envAccessRule,
        {
          selector: "CallExpression[callee.name='Number']",
          message: 'Não converta dinheiro para number: mantenha bigint de centavos.',
        },
      ],
    },
  },
]);
