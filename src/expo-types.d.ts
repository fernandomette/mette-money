// Tipos globais do Expo (por exemplo, permitir `import './arquivo.css'`).
// O Expo gera `expo-env.d.ts` com esta mesma linha, mas só ao rodar `expo start`,
// e esse arquivo fica fora do Git. Sem esta cópia versionada, `npm run typecheck`
// falharia num clone novo (e no hook pre-push) antes do primeiro `npm run web`.
/// <reference types="expo/types" />
