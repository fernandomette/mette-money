# Mette Money

Controle financeiro familiar — simples como uma planilha e consistente como um sistema financeiro.

> **Fase atual: desenvolvimento 100% local.** Sem Supabase remoto, sem Netlify, sem deploy, sem DNS. Somente dados fictícios.
> Especificação: [docs/METTE_MONEY_PROJECT_SPEC.mdx](docs/METTE_MONEY_PROJECT_SPEC.mdx) · Roadmap: [docs/METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx](docs/METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx) · Plano: [docs/PLANO_DE_EXECUCAO.md](docs/PLANO_DE_EXECUCAO.md)

## Pré-requisitos

| Ferramenta | Versão usada | Observação |
|---|---|---|
| Node.js | 24.x (`.nvmrc`) | npm 11 |
| Git | 2.44+ | |
| Docker Desktop | atual | Exige WSL2 no Windows; necessário para o Supabase local |
| Expo SDK | 58 | Expo Router, rotas em `src/app/` |
| Supabase CLI | 3.5.0 | Instalado como devDependency (`npx supabase`) |

## Instalação

```powershell
npm ci
```

```powershell
Copy-Item .env.example .env.local
```

Abra o Docker Desktop e aguarde "Engine running", depois:

```powershell
npm run db:start
```

```powershell
npm run db:status
```

Copie a URL da API e a *publishable key* exibidas para o `.env.local`. O comando também mostra os endereços do **Studio** e da **caixa de e-mail de testes** — use os endereços informados, não assuma portas fixas.

```powershell
npm run web
```

## Scripts

| Script | O que faz |
|---|---|
| `npm run web` | Expo Web em `localhost` |
| `npm run lint` | ESLint (Expo) |
| `npm run typecheck` | TypeScript `--noEmit` |
| `npm test` | Vitest |
| `npm run db:start` / `db:stop` / `db:status` | Supabase local |

## Estrutura

```text
src/app/            rotas Expo Router
src/components/     UI compartilhada
src/features/       módulos de produto
src/domain/         regras puras e dinheiro exato
src/services/       clientes e adaptadores
src/schemas/        validação (zod)
src/theme/          design tokens
supabase/           config, migrations, testes de banco, seed fictício
netlify/functions/  reservado para backend futuro/local
tests/              testes unitários e E2E
docs/               especificação, roadmap, plano e changelog
```

## Regras de segurança

- Nunca commitar `.env.local`, backups, planilhas, dumps ou chaves. Veja `.gitignore`.
- `EXPO_PUBLIC_*` é público no bundle — nenhuma chave privilegiada ali.
- Não executar `supabase link`, `db push` ou deploy nesta fase.
- `npx supabase db reset` é destrutivo: só em banco local com fixtures.
- **GitHub não é backup do banco.**

## Licença

A definir (ver spec §13). Até lá, todos os direitos reservados.
