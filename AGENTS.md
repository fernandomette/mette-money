# Mette Money — instruções para agentes

Leia integralmente `docs/METTE_MONEY_PROJECT_SPEC.mdx` e `docs/METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx` antes de implementar. Preserve as decisões D01–D32.

Este repositório é o **frontend** (`mette-money-app`). Banco, RLS, RPCs e backend ficam em `fernandomette/mette-money-api`, com as mesmas regras. O app consome a API por HTTPS e valida toda resposta com Zod; nunca usa chave privilegiada.

## Regras do projeto

- Execute **uma etapa do roadmap por vez**. Não avance sem cumprir o critério de aceite/gate da etapa atual.
- Fase atual: **somente local**. Não criar serviços remotos, não fazer deploy, nem conectar Netlify, DNS ou SMTP externo.
- Somente dados fictícios. Nunca credenciais, tokens ou dados financeiros reais no repositório, em seeds, logs ou testes.
- Dinheiro em inteiros de unidades mínimas (centavos); nunca ponto flutuante. Cotações com decimal exato.
- Operações financeiras críticas via RPC transacional (na API) com idempotência e `expected_version`.
- Toda resposta da API é validada com Zod antes de chegar à tela; formato inesperado vira estado de erro, nunca valor exibido.
- Não executar comandos destrutivos (`git push --force`, etc.) sem aprovação.
- Não declarar testes aprovados sem executá-los. Ao concluir uma etapa: atualizar o controle de execução em `docs/PLANO_DE_EXECUCAO.md`.
- Conflito com a especificação: registrar divergência e pedir decisão antes de alterar regra financeira aprovada.

## Fluxo Git obrigatório (Pull Request)

Branches permanentes: `main` (produção) e `homolog` (homologação). Ambas protegidas: só recebem PR. **Nunca** commitar ou dar push direto nelas, e **nunca** apagar a `homolog`.

- **Normal** (labels Feature, Fix, Documentation): branch a partir da `homolog`, PR para a `homolog`.
- **Urgente** (labels HotFix, HotFeature): branch a partir da `main`, PR para a `main`; depois PR `main -> homolog` para sincronizar.
- **Release**: PR `homolog -> main`, periódico, com a lista do que entra.
- Prefixos de branch: `feat/`, `fix/`, `hotfix/`, `docs/`, `chore/`, `test/`, `refactor/`.
- **Título do PR** (conferido pelo check "Título no padrão"): `<tipo>: Etapa XX - Card #N / <título>`, ex.: `feat: Etapa 01 - Card #10 / componentes base de interface`. Release: `Homolog -> Main` (descrição com um item por PR que entra: título, resumo e labels; o PR leva as labels de todos esses PRs mais `Release`). Sincronização: `sync: Main -> Homolog`. Sem card (ex.: HotFix urgente): `fix|test|refactor|chore|docs|ci: <título>`; `feat` sempre tem card. Tipos: `feat`, `fix`, `docs`, `chore`, `ci`, `test`, `refactor`. Fonte da regra: `.github/workflows/titulo-pr.yml` (se mudar, mude lá primeiro).
- Ao terminar: `git push -u origin <branch>` e `gh pr create --base <homolog|main>`, descrição em português (o que mudou, por quê, como testar, checklist de segurança), referenciando a issue do quadro.
- **Changelog**: cada PR cria o próprio arquivo em `docs/changelog/` (ex.: `etapa-01-card-14.md`) e **não** edita o `docs/CHANGELOG.md`. Antes da release, `npm run changelog:release` junta os arquivos, em um PR `chore: changelog da release DD/MM/AAAA` para a `homolog`. Regras: `docs/changelog/README.md`.
- **Nunca** fazer merge do PR: o responsável revisa e faz o merge.
- Tags de etapa e de versão somente depois do merge na `main`.
- Após o merge: `git switch homolog && git pull` antes de começar a próxima tarefa.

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
npx expo-doctor
```

Run lint, typecheck and tests before declaring any task done.

## Navigation & Routing

- Use **Expo Router**. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.

## Native rules (future)

- `ios/` and `android/` are generated (CNG). Never edit them by hand — configure via `app.json` and config plugins.
- EAS build/submit is out of scope until authorized.
