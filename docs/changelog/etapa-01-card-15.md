### Etapa 01 — Telas de ambientes e acesso inativo (15/12/2026)

- Rotas em grupos: `src/app/_layout.tsx` vira uma pilha (Stack) e as telas com barra de abas passam para `src/app/(tabs)/` (index, explore, componentes). As URLs não mudam. É a mesma reorganização planejada no card #14; quem entrar por último só junta os dois.
- Grupo novo `src/app/(ambientes)/`, em tela cheia e sem barra de abas (spec seção 10.1):
  - `/workspaces` — "Escolher ambiente". Zero vínculos: "Aguardando convite", ou "Crie seu primeiro ambiente" se houver autorização de criação. Um vínculo: entrada direta (`?trocar=1` mostra a lista). Vários vínculos: sempre escolher. Só vínculos ativos aparecem; papel e status em texto.
  - `/workspaces/new` — "Novo ambiente": nome (2 a 60 caracteres), tipo (Familiar, Pessoal, Compartilhado), moeda (BRL sugerida) e fuso (America/Sao_Paulo sugerido), validados com Zod (`src/schemas/novo-ambiente.ts`). Sem autorização de criação, mostra "sem acesso" no lugar do formulário. Nada é gravado na Etapa 01.
  - `/inactive` — "Acesso inativo", com texto por motivo (`?motivo=usuario|vinculo|ambiente`), botão **Sair** (vai para `/login`) e "Escolher outro ambiente" quando só um vínculo ou ambiente está bloqueado.
- Regra pura `decideWorkspaceEntry` em `src/domain/workspace`: decide entre bloqueado, aguardar convite, entrar direto e escolher.
- Fixtures fictícias em `src/fixtures/workspaces.ts` (ids `ficticio-*`), escolhidas pela URL com `?cenario=varios|um|nenhum|nenhum-autorizado|bloqueado|usuario-inativo`.
- Testes: unitários da regra, das fixtures e do schema; `e2e/ambientes.spec.ts` com 19 cenários em celular e desktop (lista, teclado, entrada direta, zero vínculos, formulário, sem autorização, três motivos de bloqueio), sem teste pulado.
- Depois do card #14: o destino após login e verificação deve passar de `/` para `/workspaces`.
