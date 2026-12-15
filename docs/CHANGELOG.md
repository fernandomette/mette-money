# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não lançado]

### Etapa 01 — Navegação principal e telas das abas (15/12/2026)

- Rotas do ambiente (spec seção 11) em `src/app/w/[workspaceId]/`: `home` (Início), `monthly` (Mensal), `new` (Lançar), `cards` (Cartões) e `accounts` (Contas); `/w/:id` sozinho abre o Início. Id de ambiente desconhecido mostra "Ambiente não encontrado" (`ScreenState` sem acesso), sem menu e sem nenhum valor.
- Raiz (`src/app/_layout.tsx`) passa a ser uma pilha (`Stack`). As telas do template (`index`, `explore`, `componentes`) foram para o grupo `src/app/(tabs)/`, sem mudar as URLs, porque as abas do template redirecionavam para `/` qualquer rota não declarada. É a mesma troca planejada pelo card #14.
- Casca do app (`src/components/shell/`): abas "headless" do expo-router com menu próprio. Menu **inferior** abaixo de 768px e **lateral** a partir de 768px (200px no tablet, 240px no desktop).
  - Cada item é um link (`<a href>` na web) com `aria-current="page"`. A aba ativa também tem negrito, barra indicadora e fundo, não só a cor.
  - Ao trocar de aba, o foco vai para o título (h1) da tela nova e o título do navegador muda ("Cartões · Mette Money").
  - "Pular para o conteúdo" é o primeiro item do Tab na web.
  - A casca só é desenhada no navegador (`useIsClient`), para o HTML do servidor não divergir do layout pela largura da tela (erro de hidratação #418).
- Cabeçalho na faixa da marca com ambiente ativo, "Período: Dezembro 2026" e selo "Dados fictícios".
- Telas com o layout dos protótipos 10.2–10.4:
  - Início: saldo disponível, receitas, despesas pagas, faturas pendentes e saldo projetado, todos calculados em centavos por `dashboardSummary`.
  - Mensal: despesas com status em texto, orçamento livre, pendências anteriores e receitas.
  - Lançar: formulário com Zod e `parseMoney`, que avisa que nada foi gravado.
  - Cartões: grupos de faturamento que abrem e fecham (`aria-expanded`).
  - Contas: disponível e investimentos ocultos com botão mostrar/ocultar.
  - Ações de telas futuras mostram um aviso de "chega na Etapa X".
- Fixtures fictícias em `src/fixtures/` (ids `ficticio-*`, bancos "A/B/C" e "X/Y", dinheiro em `Money`). Os totais batem entre as abas: disponível R$ 8.450,00 e projetado R$ 6.620,00. Também entram `src/domain/period` (`formatPeriod`) e `src/hooks/use-breakpoint.ts`.
- Testes:
  - Vitest: item do menu, resumo do Início, período e regras das fixtures.
  - E2E: `e2e/navegacao.spec.ts` substitui os testes do template. Cobre clique e teclado, foco no título, link de pular, botões entre abas, cartões, investimentos, formulário e ambiente inexistente, nos projetos desktop e celular e nas larguras 320, 768 e 1024px (posição do menu e sem rolagem lateral).
- `playwright.config.ts`: porta configurável por `E2E_PORT` (padrão 8091), para rodar E2E em duas worktrees ao mesmo tempo.

### Etapa 01 — Estados de tela padronizados (14/12/2026)

- `src/components/ui/screen-state.tsx`: componente `ScreenState` com os sete estados da spec (seção 10): carregando, vazio, erro, sem conexão, conflito de versão, sem acesso e sucesso. Cada estado tem título e texto padrão em português (trocáveis por tela), símbolo decorativo além da cor e ações opcionais (principal e de apoio) com o `Button`. O título usa o `SectionHeader`.
- Leitor de tela: erro, sem conexão, conflito e sem acesso usam `role="alert"` (anúncio imediato); carregando, vazio e sucesso usam `role="status"` (anúncio educado); carregando marca `aria-busy`.
- `src/components/ui/screen-state-gate.tsx`: `ScreenStateGate` e a função pura `resolveScreenStatus` aplicam a regra "nunca exibir dados de ambiente anterior durante carregamento". O conteúdo só é montado quando os dados estão prontos e pertencem ao ambiente atual; senão aparece o estado (dados de outro ambiente viram "Carregando"). Prepara o teste T28.
- Testes de renderização (Vitest + Testing Library, jsdom) para cada estado, ações por clique e teclado e a troca de ambiente.
- Vitrine `/componentes`: seção "Estados de tela", com seletor de estado e de ambiente, só com dados fictícios. E2E (`e2e/estados-de-tela.spec.ts`, celular e desktop): cada estado com o papel certo, troca de ambiente sem dados antigos na tela e ação pelo teclado.

### Etapa 01 — Componentes de formulário, confirmação e alertas (14/12/2026)

- `src/components/ui/use-zod-form.ts`: hook `useZodForm(schema, valoresIniciais)`. Valida com Zod no envio (não a cada tecla) e, depois do primeiro envio, revalida a cada alteração para o erro sumir quando corrigido. Entrega os dados já convertidos pelo schema (ex.: "180,50" vira 18050 centavos). Um erro por campo; erro de `refine` sem campo vai para o resumo.
- `src/components/ui/form-error-summary.tsx`: resumo "Corrija N campos" com `role="alert"`, recriado a cada envio com erro para o leitor de tela anunciar de novo. Cada campo continua mostrando o próprio erro no `TextField` (`aria-invalid` + `aria-describedby`).
- `src/components/ui/confirm-dialog.tsx`: diálogo modal de confirmação para ações irreversíveis (`dialog` + `aria-modal`, nome = título, descrição = mensagem). Foco inicial em **Cancelar**, Tab preso no diálogo, Escape (web) e Voltar (Android) cancelam (exceto durante o carregamento), foco volta para quem abriu. Botão de confirmar em cor de perigo e com o verbo da ação; estado "carregando" bloqueia Cancelar.
- `src/components/ui/alert-banner.tsx`: alerta de informação, sucesso, aviso e erro. Tom sempre em texto ("Erro:", "Atenção:"...) e símbolo, além da cor e da faixa lateral; erro e aviso com `role="alert"`, informação e sucesso com `role="status"`; botão opcional "Fechar alerta: <título>" com 44px e foco visível.
- Vitrine `/componentes`: seções Alertas, Formulário com validação e Confirmação. O exemplo de formulário lê o valor com `parseMoney` (card #11) e guarda `Money` em centavos (`bigint`).
- Testes: `src/components/ui/forms.test.tsx` (24 testes de teclado e leitor de tela, jsdom) e `e2e/formularios.spec.ts` (resumo de erros, Escape devolvendo o foco e confirmação no navegador, em celular e desktop, sem teste pulado).

### Título das releases (15/12/2026)

- O check "Título no padrão" passa a aceitar `Homolog -> Main` (sem o prefixo `release:`) como título das releases.
- Padrão da descrição da release registrado no `AGENTS.md` e no README: um item por PR que entra (título, resumo e labels), e o PR leva as labels de todos esses PRs mais `Release`.

### Padrão de título dos PRs (14/12/2026)

- Novo workflow `.github/workflows/titulo-pr.yml` (check "Título no padrão"): confere se o título do PR segue `<tipo>: Etapa XX - Card #N / <título>`, `release: Homolog -> Main`, `sync: Main -> Homolog` ou `fix|test|refactor|chore|docs|ci: <título>` (trabalho sem card; `feat` sempre tem card).
- Padrão registrado no `AGENTS.md`, no modelo de PR e no README.

### Etapa 01 — Dinheiro em centavos e campo de moeda (14/12/2026)

- `src/domain/money`: tipo `Money` (`amount` em centavos como `bigint` + moeda obrigatória `BRL`, `USD` ou `EUR`). Funções `money`, `zero`, `fromMinorUnits`, `toMinorUnitsString`, `add`, `subtract`, `sum`, `negate`, `compare`, `equals`, `isZero`, `isNegative`, `parseMoney`, `formatMoney` e `formatAmount`.
- Moedas diferentes nunca se somam, subtraem ou comparam (`CurrencyMismatchError`). Faixa limitada a ±9.007.199.254.740.991 centavos (`MAX_AMOUNT`), o maior inteiro que o JSON transporta sem perder dígitos; fora dela, `MoneyRangeError` em vez de truncar.
- Leitura de texto no padrão brasileiro ("1.234,56", "R$ -0,05") com arredondamento determinístico: mais de duas casas vão para o centavo mais próximo, empate para longe do zero ("0,005" -> 1 centavo; "-0,005" -> -1). Formatação pt-BR feita só com inteiros e texto ("R$ 1.234,56", "-US$ 0,05"), igual ao `Intl` mas sem depender de suporte a `bigint` no celular.
- `CurrencyField` em `src/components/ui`: reutiliza o `TextField`; os dígitos entram pela direita (1 -> R$ 0,01) e viram centavos direto com `BigInt`, nunca `parseFloat`. Negativo opcional (`allowNegative`). Um `value` em moeda diferente da `currency` do campo é tratado como vazio, para não trocar a moeda sem aviso.
- ESLint barra `parseFloat`, `parseInt`, `Math.*`, `Number(...)`, `toFixed` e `toLocaleString` no módulo de dinheiro e no campo de moeda.
- Vitrine `/componentes`: seção "Dinheiro" com escolha de moeda e campo de valor (trocar a moeda limpa o valor). Testes unitários (arredondamento, negativos, limites, moedas diferentes, campo) e E2E `e2e/dinheiro.spec.ts`.

### Etapa 01 — Componentes base de interface (14/12/2026)

- `src/components/ui`: `Button` (primário, secundário, perigo; desabilitado e carregando), `TextField` (rótulo, dica e erro em texto ligado ao campo por `aria-describedby`), `Select` (opções como `radio`, escolhida marcada com ✓, espaço e Enter pelo teclado), `Panel`, `ListItem` (vira botão com `onPress` e anuncia nome, detalhe, status e valor), `SectionHeader` (título com nível) e `StatusBadge` (sempre com texto e símbolo, não só cor).
- Acessibilidade: alvos de toque >= 44px, contorno de foco de 2px na cor `focus` (`useFocusRing`), navegação por teclado e rótulos para leitor de tela.
- `useThemeColors()` em `src/theme`: ponto único para os componentes lerem as cores; quando o tema escuro entrar, só ele muda.
- Testes de renderização com Testing Library sobre react-native-web em jsdom (`// @vitest-environment jsdom`); o Vitest agora aceita `*.test.tsx`. Dependências de desenvolvimento: `jsdom`, `@testing-library/react`, `@testing-library/user-event` e `@testing-library/jest-dom`.
- Vitrine em `/componentes` (aba "Componentes" do template, sai no #19) e teste E2E dela em celular e desktop.
- `Select`: Esc fecha a lista e o foco volta ao botão (também depois de escolher); erro ligado ao botão por `aria-invalid` e `aria-describedby`. Regiões vivas do `TextField` e do `Select` ficam sempre montadas, para o leitor de tela anunciar o erro ao aparecer.
- Nenhum teste pulado: os testes de teclado passam a rodar também no celular, e o novo `npm run check:no-skip` (`scripts/check-no-skip.mjs`, no `npm run check` e no CI) falha se houver `.skip`, `.only`, `.todo` ou `fixme` em testes.

### Etapa 01 — Design tokens do tema (14/12/2026)

- `src/theme`: cores (`colors.ts`), tipografia (`typography.ts`, fonte do sistema por plataforma em `font-family*.ts`), espaçamento, raios, alvo de toque e breakpoints (`layout.ts`), cálculo de contraste WCAG (`contrast.ts`) e o objeto `theme` (`index.ts`).
- Paleta da spec com nomes semânticos (`action`, `error`, `warning`...). Neutros complementares propostos nesta implementação: `#4A5E58` (texto secundário), `#6B7F79` (borda de campo), `#E3ECE8`, `#EDF2EF` e `#C9D6D0` (superfícies e divisórias).
- Contraste WCAG AA comprovado em testes: texto >= 4,5 e bordas/foco >= 3 em todos os pares usados. O destaque `#34D399` dá 1,8 sobre o fundo claro (reprovado até para ícones), então só é usado sobre o verde escuro (7,6); um teste garante essa regra.
- Estrutura pronta para o tema escuro futuro (`themes.dark` entra em `colors.ts`); por enquanto o app usa só o claro.
- Nenhuma cor fixa fora de `src/theme`: o template passa a usar os tokens por meio de `src/constants/theme.ts` (adaptador temporário, removido no card #19), e a fonte web passa a ser a do sistema.

### Visualizador local dos documentos .mdx (14/12/2026)

- Novo script `npm run docs` (`scripts/docs-server.mjs`): servidor local, só em `127.0.0.1:8095`, que renderiza `METTE_MONEY_PROJECT_SPEC.mdx` e `METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx` com as maquetes (Screen, Panel, Stage...) e os diagramas mermaid. Relê o arquivo a cada acesso. Só abre arquivos `.mdx` da pasta `docs/`.
- Dependências de desenvolvimento: `@mdx-js/mdx`, `remark-gfm`, `remark-frontmatter` e `mermaid`. Ferramenta de desenvolvimento, não entra no build do app.

### Etapa 01 — CI no GitHub Actions (14/12/2026)

- Workflow `.github/workflows/ci.yml`: em todo PR e push para `homolog` e `main`, sem secrets e com permissão só de leitura, roda dois checks em paralelo:
  - "Lint, tipos e testes": `npm ci`, verificador de segredos, `lint`, `typecheck` e testes unitários (Vitest).
  - "Testes E2E (Playwright)": gera o build web de produção (`expo export` + `expo serve`) e testa no Chromium, em celular (Pixel 7) e desktop. Relatório guardado como artifact quando falha.
- Playwright (`@playwright/test`, dev), `playwright.config.ts`, testes iniciais em `e2e/` (abrir sem erros, navegar por clique e por teclado) e script `npm run test:e2e`. Os testes do template serão substituídos no card da navegação principal (#16).
- Decisão: CI acrescentado ao roadmap (Etapa 01 no app; na Etapa 02, CI da API com Supabase local antes das migrations). Roda em máquina temporária do GitHub, só com dados fictícios; não conflita com a fase somente local.
- README: passo do CI no fluxo de Pull Request.
- Pendente (configuração da conta): marcar os dois checks como obrigatórios nos rulesets "Proteger homolog" e "Proteger main".

### Etapa 01 — TypeScript estrito, ESLint e scripts de qualidade (14/12/2026)

- `tsconfig.json`: `noUncheckedIndexedAccess` ativado (além de `strict`); acesso como `lista[i]` passa a ser tratado como possivelmente `undefined`.
- ESLint 9 com `eslint-config-expo` (dependências de desenvolvimento) e `eslint.config.js`; `npm run lint` roda sem perguntas.
- `src/expo-types.d.ts` versionado, para `npm run typecheck` funcionar num clone novo (o `expo-env.d.ts` só é gerado pelo `expo start` e fica fora do Git).
- Corrigidos o erro de tipo do template em `src/components/app-tabs.web.tsx` (o `ref` do slot continua repassado ao `Pressable`, com cast explícito) e o erro de lint em `src/hooks/use-color-scheme.web.ts` (agora com `useSyncExternalStore`).
- Novo script `npm run check` (lint + typecheck + testes). Hook `pre-push` passa a bloquear push com erro de tipo.

### Ajustes na revisão automática de PR (14/12/2026)

- Lint passa a rodar quando o repositório tem só um dos formatos de configuração do ESLint (antes era dado como "não rodou").
- Comentários comuns no PR não cancelam mais uma revisão em andamento; só um push novo cancela.
- Comentários da revisão citam sempre o ID exato do roteiro; o resumo das checagens aparece também no log.
- O revisor só comenta: edição, commit e push ficam bloqueados e a API do GitHub é usada só para leitura.

### Revisão automática de PR (14/12/2026)

- Roteiro de revisão do tech lead em `docs/REVISOR_DE_PR.md`: etapas, IDs, tipo e severidade de cada verificação.
- Workflow `.github/workflows/revisao-pr.yml`: a cada PR aberto ou atualizado (e com `@claude revise`), roda as checagens automáticas e o Claude comenta nas linhas do código seguindo o roteiro. Não aprova nem faz merge.
- Requer o app Claude do GitHub instalado e o secret `CLAUDE_CODE_OAUTH_TOKEN`.

### Arquivo de configuração único (14/12/2026)

- `.env.local` substituído por um único `.env`, organizado por seções e criado a partir do `.env.example`. Mesmo padrão do `mette-money-api`.
- README, SECURITY.md, roadmap e plano atualizados.
- Branches mescladas passam a ser apagadas automaticamente nos dois repositórios (*Automatically delete head branches*); `main` e `homolog` são preservadas pelos rulesets.
- Label `Release` criada nos dois repositórios para os PRs `homolog -> main`.

## [Release 14/12/2026] - PR #44 (homolog -> main)

Primeiro release pelo fluxo `homolog -> main`. A branch `homolog` permaneceu após o merge, confirmando a proteção contra exclusão. Issues entregues: #6 e #7.

### Separação em dois repositórios e branch homolog (14/12/2026)

- Repositório renomeado de `mette-money` para `mette-money-app` (frontend e documentação). Banco, RLS, RPCs e backend movidos para o novo `mette-money-api`.
- Removidos deste repositório: `supabase/`, `netlify/functions/`, scripts `db:*` e o Supabase CLI. A API local passa a ser iniciada na pasta do `mette-money-api`.
- Branch permanente `homolog` criada a partir da `main` e protegida pelo ruleset "Proteger homolog". Fluxo: trabalho normal por PR para a `homolog`; urgente por PR para a `main` com sincronização; releases `homolog -> main`.
- Spec e roadmap 1.2.0: repositórios, regra de compatibilidade da API e validação das respostas com Zod (sem tipos gerados do banco no frontend).
- README, AGENTS.md, template de PR, `.env.example` e plano de execução atualizados.
- Segurança nos dois repositórios: secret scanning, push protection, alertas e correções do Dependabot e canal privado de vulnerabilidades.
- Alertas do Dependabot #1 e #2 (`minimatch`, dependência transitiva de `@expo/fingerprint`) dispensados como risco tolerável: ferramenta de build, sem entrada de usuário; reavaliar a cada atualização do Expo SDK.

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
