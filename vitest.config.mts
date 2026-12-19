import path from 'node:path';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Nos testes, os componentes rodam com o react-native-web (a mesma base da versão web do app),
    // pois o Node não executa o React Native de verdade.
    alias: {
      'react-native': 'react-native-web',
      '@': path.resolve(import.meta.dirname, 'src'),
    },
    // Igual ao Metro na web: `arquivo.web.tsx` tem preferência sobre `arquivo.tsx`.
    extensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.mjs', '.js', '.json'],
  },
  test: {
    include: ['tests/**/*.test.ts', 'tests/**/*.test.mjs', 'src/**/*.test.ts', 'src/**/*.test.tsx'],
    // Padrão Node (tokens, regras puras). Testes de componente pedem o navegador simulado
    // com o comentário `// @vitest-environment jsdom` na primeira linha.
    environment: 'node',
  },
});
