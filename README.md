# Mette Money

Controle financeiro familiar — simples como uma planilha e consistente como um sistema financeiro.

> **Fase atual: desenvolvimento 100% local.** Sem Supabase remoto, sem Netlify, sem deploy, sem DNS. Somente dados fictícios.

| Repositório | Conteúdo |
|---|---|
| **mette-money-app** (este) | Frontend Expo (web e futuro celular) e documentação principal |
| [mette-money-api](https://github.com/fernandomette/mette-money-api) | Banco de dados (Supabase/PostgreSQL), regras RLS, RPCs e backend |

O app consome a API por HTTPS com o token do usuário e valida as respostas com Zod. Cada repositório é publicado de forma independente.
> Especificação: [docs/METTE_MONEY_PROJECT_SPEC.mdx](docs/METTE_MONEY_PROJECT_SPEC.mdx) · Roadmap: [docs/METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx](docs/METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx) · Plano: [docs/PLANO_DE_EXECUCAO.md](docs/PLANO_DE_EXECUCAO.md)

## Pré-requisitos

| Ferramenta | Versão | Observação |
|---|---|---|
| Node.js | 24.x (ver `.nvmrc`) | Inclui o npm 11 |
| Git | 2.40+ | |
| Docker | Docker Desktop (Windows/macOS) ou Docker Engine (Linux) | Necessário para rodar a API localmente |
| WSL2 | somente Windows | Usado pelo Docker Desktop |

O Expo SDK 58 é instalado pelo próprio projeto (`npm ci`). Docker e WSL2 são usados pelo repositório da API; veja o README de lá.

### Windows

1. Node.js 24 LTS: instalador em <https://nodejs.org> ou `winget install OpenJS.NodeJS.24`.
2. Git: <https://git-scm.com/download/win> ou `winget install Git.Git`.
3. WSL2 (PowerShell **como administrador**), depois reiniciar:
   ```powershell
   wsl --install
   ```
4. Docker Desktop: <https://www.docker.com/products/docker-desktop/> (manter "Use WSL 2").

### Linux (Ubuntu/Debian)

1. Node.js 24 via [nvm](https://github.com/nvm-sh/nvm):
   ```bash
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
   nvm install 24
   ```
2. Git:
   ```bash
   sudo apt update && sudo apt install -y git
   ```
3. Docker Engine: seguir <https://docs.docker.com/engine/install/> e permitir uso sem `sudo`:
   ```bash
   sudo usermod -aG docker $USER   # depois, sair e entrar de novo na sessão
   ```

### macOS

Node 24 via nvm (mesmos comandos do Linux) ou <https://nodejs.org>; Git via `xcode-select --install`; Docker Desktop para Mac.

## Instalação do projeto

Os comandos são os mesmos nos três sistemas; muda apenas a forma de copiar arquivos.

### 1. Baixar o código e as dependências

```bash
git clone https://github.com/fernandomette/mette-money-app.git
cd mette-money-app
npm ci
```

`npm ci` instala exatamente as versões registradas em `package-lock.json`.

### 2. Ativar a proteção contra envio de segredos (uma vez por clone)

```bash
git config core.hooksPath .githooks
```

A partir daí, todo `git commit` e todo `git push` executam `scripts/check-secrets.mjs` (o push também roda a checagem de tipos e os testes) e são bloqueados se houver `.env`, planilhas, dumps, chaves ou tokens. Vulnerabilidades: ver [SECURITY.md](SECURITY.md).

### 3. Criar o arquivo de configuração local

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS (bash/zsh):**

```bash
cp .env.example .env
```

O `.env` é o único arquivo de configuração local, organizado por seções. É ignorado pelo Git e nunca deve ser enviado.

### 4. Iniciar a API local

A API fica no repositório [mette-money-api](https://github.com/fernandomette/mette-money-api). Siga o README de lá (clonar ao lado deste projeto, `npm ci`, `npm run db:start`).

O comando `npm run db:status`, executado **na pasta da API**, mostra a URL da API e a *publishable key*: copie as duas para o `.env` **deste** projeto. **Nunca** coloque a *secret key* aqui nem em variáveis `EXPO_PUBLIC_*`.

> **Etapa 01:** o app ainda usa só dados fictícios (`EXPO_PUBLIC_BACKEND=fixtures`, o padrão) e abre sem `.env` e sem a API rodando. A API local passa a ser usada na Etapa 02 (`EXPO_PUBLIC_BACKEND=supabase`).

### 5. Iniciar o app

```bash
npm run web
```

Abra o endereço exibido (normalmente `http://localhost:8081`).

## Scripts

| Script | O que faz |
|---|---|
| `npm run web` | Expo Web em `localhost` |
| `npm run docs` | Abre os documentos `.mdx` de `docs/` em http://localhost:8095, com as maquetes de tela e os diagramas desenhados, para analisar o layout. Pode rodar junto com o `npm run web` (em outro terminal); salve o `.mdx` e recarregue a página para ver a mudança |
| `npm run lint` | ESLint com as regras do Expo (`eslint.config.js`) |
| `npm run typecheck` | Checagem de tipos TypeScript (modo estrito) |
| `npm test` | Testes unitários (Vitest), em `tests/` e `src/` |
| `npm run test:e2e` | Testes ponta a ponta (Playwright), em `e2e/`: gera o build web, abre no Chromium e testa em celular e desktop. Na primeira vez, instale o navegador com `npx playwright install chromium` |
| `npm run check` | Roda `lint`, `typecheck` e `test` em sequência; use antes de abrir um PR |
| `npm run check:secrets` | Procura arquivos/segredos proibidos antes de commitar |

## Rotina diária

Início do dia:

```bash
# terminal 1, na pasta mette-money-api
git pull
npm run db:start

# terminal 2, na pasta mette-money-app
git pull
npm ci              # só se package-lock.json mudou
npm run web
```

### Fluxo de trabalho: branch → Pull Request → revisão → merge

Duas branches permanentes, ambas protegidas por rulesets (*Settings → Rules → Rulesets*: **"Proteger main"** e **"Proteger homolog"**). Elas só recebem Pull Request, exigem comentários de revisão resolvidos e bloqueiam force push e exclusão.

| Branch | Papel |
|---|---|
| `main` | Produção: o que já foi liberado |
| `homolog` | Homologação: base de todo trabalho não urgente; nunca é apagada |

| Tipo de trabalho (label) | Sai de | PR para | Depois |
|---|---|---|---|
| Feature, Fix, Documentation | `homolog` | `homolog` | Entra na `main` no próximo release |
| HotFix, HotFeature | `main` | `main` | PR `main -> homolog` para sincronizar |
| Release (periódico) | `homolog` | `main` | Tag de versão |

1. Atualizar a `homolog` e criar uma branch para a tarefa:
   ```bash
   git switch homolog
   git pull
   git switch -c feat/nome-da-tarefa
   ```
2. Trabalhar e salvar (pode haver vários commits):
   ```bash
   git status                      # o que mudou?
   git add -A
   git diff --cached --stat        # revisar a lista do que vai subir
   git commit -m "feat: descreva o que foi feito"
   ```
3. Enviar a branch e abrir o Pull Request:
   ```bash
   git push -u origin feat/nome-da-tarefa
   gh pr create --base homolog --title "feat: Etapa 01 - Card #10 / componentes base de interface"
   ```
4. **CI automático:** o workflow `.github/workflows/ci.yml` roda no GitHub dois checks: **"Lint, tipos e testes"** (verificador de segredos, `lint`, `typecheck` e testes unitários) e **"Testes E2E (Playwright)"** (o app aberto no navegador, em celular e desktop). Vermelho bloqueia o merge quando os checks estão marcados como obrigatórios nos rulesets. Para ver o erro: no PR, *Checks* → clicar no passo que falhou; no E2E, o relatório com prints fica em *Artifacts* da execução.
5. **Revisão no GitHub** (aba *Pull requests* → *Files changed*): ler cada arquivo, conferir o checklist de segurança abaixo e comentar o que precisar mudar.
6. Aprovado: botão **Merge pull request** (ou *Squash and merge*) → *Confirm*. A branch da tarefa é apagada automaticamente (*Settings → General → Automatically delete head branches*); o histórico continua no PR. `main` e `homolog` nunca são apagadas, porque os rulesets bloqueiam a exclusão.
7. Voltar para a `homolog` atualizada:
   ```bash
   git switch homolog
   git pull
   ```

As tarefas ficam no quadro Kanban do projeto, compartilhado com a API. Uma issue só fecha automaticamente (`Closes #N`) quando o PR chega à `main`, ou seja, no release.

Título do PR: `<tipo>: Etapa XX - Card #N / <título>` (etapa e card do quadro). Releases usam `Homolog -> Main` (descrição com um item por PR que entra: título, resumo e labels) e sincronizações `sync: Main -> Homolog`; trabalho sem card (ex.: HotFix urgente) usa `fix|test|refactor|chore|docs|ci: <título>`, e `feat` sempre tem card. O check **"Título no padrão"** (`.github/workflows/titulo-pr.yml`) fica vermelho se o título sair do padrão; para corrigir, edite o título no GitHub.

Prefixos de branch e de commit: `feat` (funcionalidade), `fix` (correção), `docs` (documentação), `chore` (manutenção), `test` (testes), `refactor` (reorganização sem mudar comportamento).

Fim do dia: se a tarefa não terminou, faça commit e `git push` da **branch** (o trabalho fica salvo no GitHub sem entrar na `homolog`); `npm run db:stop`, na pasta da API, desliga o banco local.

## Segurança do repositório

> **Este repositório é público.** Tudo que é enviado com `git push` fica visível para qualquer pessoa, para sempre no histórico.

Proteções automáticas (após `git config core.hooksPath .githooks`):

| Momento | Hook | O que verifica |
|---|---|---|
| `git commit` | `.githooks/pre-commit` | Arquivos e padrões de segredos |
| `git push` | `.githooks/pre-push` | Segredos + testes; cancela o envio se falhar |

### Checklist antes de cada push (diário/semanal)

1. `git status` — há algum arquivo inesperado?
2. `git diff --cached --stat` — a lista do que vai subir faz sentido?
3. `git diff --cached` — ler as mudanças; procurar e-mails, nomes, valores, URLs ou dados reais.
4. Nenhum `.env*` (exceto `.env.example`), planilha, backup, dump, print de tela com dados reais.
5. Seeds e testes usam apenas dados fictícios (`usuario@exemplo.com`, valores inventados).
6. `npm run check:secrets` e `npm test` passam (os hooks fazem isso automaticamente).
7. Nenhum comentário com senha, IP, endereço interno ou procedimento privilegiado (ex.: como promover Master).

### Revisão mensal

- `npm audit` — vulnerabilidades em dependências.
- Aba *Security* do GitHub — alertas de Dependabot e secret scanning.
- Conferir quem tem acesso ao repositório (*Settings → Collaborators*).

### Regras

- Vai para o Git: código, migrations, testes, documentação e seed **fictício**.
- **Nunca** vai para o Git: `.env`, chaves, tokens, senhas, backups, planilhas `.xlsx`, dumps de banco, dados financeiros reais. Ver `.gitignore`.
- `EXPO_PUBLIC_*` é público no bundle do navegador — nenhuma chave privilegiada ali.
- Se um segredo for enviado por engano: **revogue/troque a chave imediatamente**. Apagar o arquivo em um commit novo não remove do histórico.
- Não executar deploy nesta fase.
- **GitHub não é backup do banco de dados.**

## Estrutura

```text
src/app/            rotas (telas) Expo Router
src/components/     UI compartilhada
src/features/       módulos de produto
src/domain/         regras puras e dinheiro exato (sem React, Expo ou Supabase)
src/services/       adaptadores (sessão, backend, arquivos), cliente Supabase e TanStack Query
src/state/          estado de interface (Zustand)
src/schemas/        validação (zod)
src/theme/          design tokens
scripts/            utilitários (verificador de segredos)
.githooks/          hooks do Git (pre-commit)
tests/              testes unitários e E2E
docs/               especificação, roadmap, plano e changelog
```

## Camadas e estado (card #18)

| Onde | O que mora ali | Exemplo |
|---|---|---|
| `src/domain/` | Regras puras, testadas no Node sem interface. O lint barra React, Expo, Supabase, TanStack e Zustand aqui | `decideWorkspaceEntry`, `AppError`, `Period`, `Money` |
| `src/schemas/` | Zod: valida toda resposta da API (e das fixtures) antes de chegar à tela | `membershipListSchema` |
| `src/services/` | Adaptadores com contrato (`SessionAdapter`, `BackendAdapter`, `FileAdapter`). Hoje: fixtures em memória; Etapa 02: Supabase | `useServices()` |
| TanStack Query (`src/services/query`) | Dados **remotos** em cache, por tela | `useSession()`, `useWorkspaces()`, `useSignOut()` |
| Zustand (`src/state`) | Só estado **de interface**: ambiente escolhido, mês em foco, menu recolhido. Nunca token, sessão, lista da API ou dinheiro | `useUiStore` |

Como a chave privilegiada fica fora do app:

1. `npm run check:secrets` (pre-commit, pre-push e CI) barra `.env`, chaves do Supabase, JWTs e variáveis `EXPO_PUBLIC_*` com nome de chave secreta.
2. `src/services/config.ts` é o único lugar que lê `EXPO_PUBLIC_*` e recusa a *secret key* e a *service_role* (o app não sobe com elas).
3. O ESLint barra leitura de `EXPO_PUBLIC_*` fora do `config.ts` e import do Supabase fora de `src/services/supabase/`.
4. A `Session` entregue às telas não tem token: ele fica dentro do adaptador e nunca vai para URL, cache, Zustand ou log.

## Licença

A definir (ver spec §13). Até lá, todos os direitos reservados.
