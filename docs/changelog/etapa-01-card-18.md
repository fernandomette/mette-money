### Etapa 01 — Adaptadores, TanStack Query e Zustand (15/12/2026)

- `src/domain/errors`: `AppError` com os tipos `unauthenticated`, `forbidden`, `not-found`, `conflict`, `validation`, `offline` e `unexpected`; conversão dos status HTTP da spec (seção 8); `isRetryable` (só falha passageira repete) e `screenKindForError`, que liga o erro ao `ScreenState` do card #13. Mensagens em português, sem detalhe interno.
- `src/domain/workspace`: tipos de ambiente e vínculo e as regras `decideWorkspaceEntry` (nenhum vínculo ativo, um só ou vários: escolher), `canOpenWorkspace` e `isWorkspaceAdmin`.
- `src/domain/period`: período mês/ano (`parsePeriod`, `formatPeriod`, `formatPeriodLabel` "dezembro de 2026", próximo/anterior e `periodOf` no fuso do ambiente).
- `src/schemas/workspace.ts`: Zod dos vínculos no formato do banco (snake_case) convertido para o domínio, e do formulário "Novo ambiente".
- `src/services`: contratos `SessionAdapter` (a sessão não carrega token), `BackendAdapter` (`listWorkspaces`, `createWorkspace`) e `FileAdapter` (download e escolha de arquivo na web; no nativo, "ainda não disponível"). Implementações com DADOS FICTÍCIOS em memória, que validam com o mesmo Zod da API e simulam atraso e falhas.
- Testes de contrato reutilizáveis (`src/services/contracts`): as fixtures passam hoje e a implementação Supabase vai passar pelos mesmos na Etapa 02, inclusive o isolamento entre ambientes.
- `src/services/supabase/client.ts`: cliente com URL e publishable key, sem sessão gravada no navegador e sem ler token da URL. Ainda não usado pelas telas (adaptadores Supabase na Etapa 02).
- `src/services/config.ts`: única leitura de `EXPO_PUBLIC_*`. Sem `.env` usa as fixtures; recusa a secret key e a service_role; exige https fora de 127.0.0.1/localhost. `.env.example` ganhou `EXPO_PUBLIC_BACKEND=fixtures`.
- TanStack Query: `createQueryClient` (repete só falha de rede, uma vez; escrita nunca repete), chaves por ambiente (`['workspace', id, ...]`), limpeza ao trocar de ambiente e ao sair, e os hooks `useSession`, `useWorkspaces`, `useCreateWorkspace`, `useSignOut` e `useSwitchWorkspace`. `AppProviders` envolve o app em `src/app/_layout.tsx`.
- Zustand (`src/state/ui-store.ts`): só estado de interface (ambiente escolhido, mês em foco, menu lateral), sem `persist`; `reset` ao sair.
- ESLint: `src/domain` não importa React, Expo, Supabase, TanStack, Zustand nem telas; `@supabase/*` só em `src/services/supabase/`; `EXPO_PUBLIC_*` só em `src/services/config.ts`.
- `check-secrets`: barra variáveis `EXPO_PUBLIC_*` com nome de chave secreta, service_role ou privada.
- README: tabela de camadas e as barreiras contra chave privilegiada no app.
