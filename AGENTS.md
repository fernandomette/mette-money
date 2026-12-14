# Mette Money — instruções para agentes

Leia integralmente `docs/METTE_MONEY_PROJECT_SPEC.mdx` e `docs/METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx` antes de implementar. Preserve as decisões D01–D32.

## Regras do projeto

- Execute **uma etapa do roadmap por vez**. Não avance sem cumprir o critério de aceite/gate da etapa atual.
- Fase atual: **somente local**. Não criar serviços remotos, não executar `supabase link`, `db push`, deploy, nem conectar Netlify, DNS ou SMTP externo.
- Somente dados fictícios. Nunca credenciais, tokens ou dados financeiros reais no repositório, em seeds, logs ou testes.
- Dinheiro em inteiros de unidades mínimas (centavos); nunca ponto flutuante. Cotações com decimal exato.
- Operações financeiras críticas via RPC transacional com idempotência e `expected_version`.
- RLS default deny; testar acesso cruzado entre ambientes.
- Não executar comandos destrutivos (`supabase db reset`, `git push --force`, etc.) sem aprovação.
- Não declarar testes aprovados sem executá-los. Ao concluir uma etapa: atualizar `docs/CHANGELOG.md` e o controle de execução em `docs/PLANO_DE_EXECUCAO.md`.
- Conflito com a especificação: registrar divergência e pedir decisão antes de alterar regra financeira aprovada.

## Fluxo Git obrigatório (Pull Request)

- **Nunca** commitar ou dar push direto na `main`. Toda mudança vai para uma branch: `feat/…`, `fix/…`, `docs/…`, `chore/…`, `test/…`.
- Ao terminar: `git push -u origin <branch>` e abrir Pull Request para `main` com `gh pr create`, descrição em português (o que mudou, por quê, como testar, checklist de segurança).
- **Nunca** fazer merge do PR: o responsável revisa e faz o merge.
- Tags de etapa (`local-NN`) somente depois do merge, sobre a `main` atualizada.
- Após o merge: `git switch main && git pull` antes de começar a próxima tarefa.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt and follow its links; never answer from memory.

## Commands

```bash
npx expo install <package>  # ALWAYS use for Expo/RN packages — resolves SDK-compatible versions
npm run web                 # Expo Web on localhost
npm run lint
npm run typecheck
npm test
npx supabase start | status | stop
npx supabase migration new <nome>
npx supabase test db
npx expo-doctor
```

Run lint, typecheck and tests before declaring any task done.

## Navigation & Routing

- Use **Expo Router**. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.

## Native rules (future)

- `ios/` and `android/` are generated (CNG). Never edit them by hand — configure via `app.json` and config plugins.
- EAS build/submit is out of scope until authorized.
