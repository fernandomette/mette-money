# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não lançado]

### Etapa 00 — Fundação do ambiente local (07/12/2026)

- Projeto criado com `create-expo-app` (template default, Expo SDK 58, Expo Router em `src/app`).
- Dependências: `@supabase/supabase-js`, `@tanstack/react-query`, `zustand`, `zod`; dev: `supabase` (CLI 3.5.0), `vitest`.
- `npx supabase init` (config em `supabase/config.jsonc`).
- Estrutura de pastas conforme roadmap; `.gitignore` reforçado para dados e segredos; `.env.example` sem valores reais.
- Scripts `typecheck`, `test`, `web`, `db:start`, `db:stop`, `db:status`.
- Node fixado em 24 (`.nvmrc` e `engines`).
- Removido o `LICENSE` do template (copyright da Expo); licença do projeto ainda a definir (spec §13).

### Preparação para o GitHub (08/12/2026)

- README com instalação para Windows, Linux e macOS, rotina diária de commit/push e regras de segurança.
- `scripts/check-secrets.mjs` (`npm run check:secrets`): bloqueia `.env`, planilhas, dumps, chaves e padrões de tokens.
- Hook `.githooks/pre-commit` executa o verificador antes de cada commit (`git config core.hooksPath .githooks`).
- `.gitattributes`: finais de linha LF padronizados entre sistemas.
- Repositório definido como **público**: hook `.githooks/pre-push` (segredos + testes), `SECURITY.md` e checklist de publicação no README.
- Pendência conhecida: `npm run typecheck` falha em `src/components/app-tabs.web.tsx` (componente do template, substituído na etapa 01).
