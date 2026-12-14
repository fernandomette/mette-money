# Mette Money

Controle financeiro familiar — simples como uma planilha e consistente como um sistema financeiro.

> **Fase atual: desenvolvimento 100% local.** Sem Supabase remoto, sem Netlify, sem deploy, sem DNS. Somente dados fictícios.
> Especificação: [docs/METTE_MONEY_PROJECT_SPEC.mdx](docs/METTE_MONEY_PROJECT_SPEC.mdx) · Roadmap: [docs/METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx](docs/METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx) · Plano: [docs/PLANO_DE_EXECUCAO.md](docs/PLANO_DE_EXECUCAO.md)

## Pré-requisitos

| Ferramenta | Versão | Observação |
|---|---|---|
| Node.js | 24.x (ver `.nvmrc`) | Inclui o npm 11 |
| Git | 2.40+ | |
| Docker | Docker Desktop (Windows/macOS) ou Docker Engine (Linux) | Necessário para o Supabase local |
| WSL2 | somente Windows | Usado pelo Docker Desktop |

Expo SDK 58 e Supabase CLI 3.5 são instalados pelo próprio projeto (`npm ci`); não é preciso instalá-los globalmente.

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
git clone <URL_DO_REPOSITORIO> mette-money
cd mette-money
npm ci
```

`npm ci` instala exatamente as versões registradas em `package-lock.json`.

### 2. Ativar a proteção contra envio de segredos (uma vez por clone)

```bash
git config core.hooksPath .githooks
```

A partir daí, todo `git commit` e todo `git push` executam `scripts/check-secrets.mjs` (o push também roda os testes) e são bloqueados se houver `.env`, planilhas, dumps, chaves ou tokens. Vulnerabilidades: ver [SECURITY.md](SECURITY.md).

### 3. Criar o arquivo de configuração local

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env.local
```

**Linux / macOS (bash/zsh):**

```bash
cp .env.example .env.local
```

O `.env.local` é ignorado pelo Git e nunca deve ser enviado.

### 4. Iniciar o Supabase local

Abra o Docker (Windows/macOS: Docker Desktop até mostrar **Engine running**; Linux: `sudo systemctl start docker` se não estiver ativo) e rode:

```bash
npm run db:start
npm run db:status
```

O primeiro `db:start` baixa as imagens Docker (alguns minutos). O `db:status` mostra os endereços da **API**, do **Studio** e da **caixa de e-mail de testes**, além das chaves locais. Use os endereços exibidos — não assuma portas fixas.

> **Windows — portas na rede:** o Docker Desktop publica as portas do Supabase em todas as interfaces (`0.0.0.0`), e o ajuste `"ip"` do Docker Engine não muda isso. Mantenha o Firewall do Windows ativo e, como reforço, crie uma regra de bloqueio (PowerShell **como administrador**; o tráfego do próprio PC continua funcionando):
>
> ```powershell
> New-NetFirewallRule -DisplayName "Mette Money - bloquear Supabase local na rede" -Direction Inbound -Protocol TCP -LocalPort 54320-54329 -Action Block -Profile Any
> ```
>
> Linux: o Docker Engine respeita `"ip": "127.0.0.1"` em `/etc/docker/daemon.json`.

Copie a URL da API e a *publishable key* para o `.env.local`. **Nunca** coloque a *secret key* em variáveis `EXPO_PUBLIC_*`.

### 5. Iniciar o app

```bash
npm run web
```

Abra o endereço exibido (normalmente `http://localhost:8081`).

## Scripts

| Script | O que faz |
|---|---|
| `npm run web` | Expo Web em `localhost` |
| `npm run lint` | ESLint (Expo) |
| `npm run typecheck` | Checagem de tipos TypeScript |
| `npm test` | Testes (Vitest) |
| `npm run check:secrets` | Procura arquivos/segredos proibidos antes de commitar |
| `npm run db:start` / `db:stop` / `db:status` | Supabase local |

## Rotina diária

Início do dia:

```bash
git pull
npm ci              # só se package-lock.json mudou
npm run db:start
npm run web
```

### Fluxo de trabalho: branch → Pull Request → revisão → merge

A `main` só recebe mudanças **revisadas por Pull Request**. Ninguém faz push direto na `main`: o GitHub recusa, pelo ruleset **"Proteger main"** (*Settings → Rules → Rulesets*), que exige Pull Request, exige comentários de revisão resolvidos e bloqueia force push e exclusão da branch.

1. Atualizar a `main` e criar uma branch para a tarefa:
   ```bash
   git switch main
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
   gh pr create --base main --fill
   ```
4. **Revisão no GitHub** (aba *Pull requests* → *Files changed*): ler cada arquivo, conferir o checklist de segurança abaixo e comentar o que precisar mudar.
5. Aprovado: botão **Merge pull request** (ou *Squash and merge*) → *Confirm* → *Delete branch*.
6. Voltar para a `main` atualizada:
   ```bash
   git switch main
   git pull
   ```

Prefixos de branch e de commit: `feat` (funcionalidade), `fix` (correção), `docs` (documentação), `chore` (manutenção), `test` (testes), `refactor` (reorganização sem mudar comportamento).

Fim do dia: se a tarefa não terminou, faça commit e `git push` da **branch** (o trabalho fica salvo no GitHub sem entrar na `main`); `npm run db:stop` desliga o banco local.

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
- **Nunca** vai para o Git: `.env.local`, chaves, tokens, senhas, backups, planilhas `.xlsx`, dumps de banco, dados financeiros reais. Ver `.gitignore`.
- `EXPO_PUBLIC_*` é público no bundle do navegador — nenhuma chave privilegiada ali.
- Se um segredo for enviado por engano: **revogue/troque a chave imediatamente**. Apagar o arquivo em um commit novo não remove do histórico.
- Não executar `supabase link`, `db push` ou deploy nesta fase.
- `npx supabase db reset` apaga o banco local: use apenas com dados fictícios.
- **GitHub não é backup do banco de dados.**

## Estrutura

```text
src/app/            rotas (telas) Expo Router
src/components/     UI compartilhada
src/features/       módulos de produto
src/domain/         regras puras e dinheiro exato
src/services/       clientes e adaptadores
src/schemas/        validação (zod)
src/theme/          design tokens
supabase/           config, migrations, testes de banco, seed fictício
netlify/functions/  reservado para backend futuro/local
scripts/            utilitários (verificador de segredos)
.githooks/          hooks do Git (pre-commit)
tests/              testes unitários e E2E
docs/               especificação, roadmap, plano e changelog
```

## Licença

A definir (ver spec §13). Até lá, todos os direitos reservados.
