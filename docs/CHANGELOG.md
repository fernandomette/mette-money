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
- Primeiro push para `github.com/fernandomette/mette-money` (público).

### Supabase local (08/12/2026)

- WSL2 e Docker Desktop instalados; `npx supabase start` executado com sucesso (12 imagens, PostgreSQL 17).
- `.env.local` criado com URL da API e publishable key locais (ignorado pelo Git).
- `analytics` desativado em `supabase/config.jsonc`: o coletor `vector` reiniciava em loop no Windows.

### Fluxo de Pull Request (14/12/2026)

- A partir de agora, toda mudança vai por branch + Pull Request para `main`, com revisão e merge feitos pelo responsável. Documentado no README e no AGENTS.md.

### Fechamento da Etapa 00 (14/12/2026) — tag `local-00`

- Supabase reiniciado sem analytics/vector: 10 contêineres saudáveis.
- Portas: o Docker Desktop para Windows **ignora** `"ip": "127.0.0.1"` do `daemon.json` (testado com contêiner de prova); o Supabase CLI não oferece bind explícito. Proteção efetiva verificada: Firewall do Windows ativo (perfil Público, entrada bloqueada por padrão) e nenhuma regra liberando Docker/portas 5432x. Recomendada regra explícita de bloqueio (README).
- Critérios de saída verificados: Expo Web (HTTP 200), Studio, Mailpit e Auth respondendo; sem vínculo com Supabase remoto ou Netlify; `check:secrets` e testes OK.

### Documentação — IA como fase futura (08/12/2026)

- Spec 1.1.0: seção 16 com capacidades A1–A6 (linguagem natural, comprovantes, sugestões, perguntas com RAG/pgvector, conciliação assistida, servidor MCP), regras propostas IA01–IA12 e testes TIA01–TIA10. D01–D32 inalteradas.
- Roadmap 1.1.0: etapa 11 (IA) após a publicação, com ordem interna e gate.
- Plano: etapa 11 e guia 6.8 (conta do provedor de LLM, com limite de gasto).
- Pendência conhecida: `npm run typecheck` falha em `src/components/app-tabs.web.tsx` (componente do template, substituído na etapa 01).
