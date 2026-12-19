# Mette Money — Plano de execução

> Derivado de `METTE_MONEY_PROJECT_SPEC.mdx` (v1.0.0) e `METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx` (v1.0.0).
> Data da análise: 07/12/2026. Nada foi instalado, criado ou publicado ao gerar este plano.

---

## 0. Diagnóstico do computador (verificado em 07/12/2026)

| Ferramenta | Situação | Ação necessária |
|---|---|---|
| Node.js | **v18.12.1 — desatualizado** | Atualizar para Node **LTS (22 ou 24)**. Expo e Supabase CLI atuais não suportam Node 18. |
| npm | 8.19.2 | Atualiza junto com o Node. |
| Git | 2.44.0 | OK. |
| Docker Desktop | **Não instalado** | Obrigatório para o Supabase local. Exige WSL2. |
| WSL2 | Não detectado | Instalar antes do Docker. |
| GitHub CLI (`gh`) | Não instalado | Opcional (facilita login no GitHub). |

**Observações sobre a pasta atual**

- A pasta `Desktop\Sistema Financeiro Money Mette\App money` tem espaços no caminho e fica na Área de Trabalho. O roadmap pede que o projeto **não** fique em pasta sincronizada (OneDrive/Google Drive). Recomendo criar o código em `C:\dev\mette-money` e copiar estes documentos para `C:\dev\mette-money\docs\`.
- Os docs estão em `Docs/` (maiúsculo). O roadmap espera `docs/`. Ajustar ao criar o repositório.

---

## 1. Visão geral das etapas

| # | Etapa | Contas de terceiros envolvidas | Gate para avançar | Tag Git |
|---|---|---|---|---|
| 00 | Ambiente e repositório | **GitHub** (obrigatória), Docker (opcional) | Expo abre, Supabase local abre, 1º push feito | `local-00` |
| 01 | Interface base e design system | — | Navegação mobile/desktop, typecheck e testes OK | `local-01` |
| 02 | Autenticação, ambientes, Master, dispositivos | — (e-mail local de teste) | **Gate de segurança** T01–T05, T28, T29 | `local-02` |
| 03 | Cadastros e livro de movimentos | — | T14, T15, T18, T19, T26 | `local-03` |
| 04 | Planejamento mensal | — | T06, T07, T27, T31 | `local-04` |
| 05 | Cartões, faturas e parcelas | — | T08–T13, T18, T30 | `local-05` |
| 06 | Conciliação, investimentos e câmbio | — | T16, T17, T20–T22 | `local-06` |
| 07 | Dashboard, relatórios e alertas | — | T26, T30, T31 + projeção | `local-07` |
| 08 | Backup XLSX e restauração | — | T23–T25, T32 | `local-08` |
| 09 | Homologação local | — | T01–T32 todos verdes, sem segredos | `v0.1.0-local` |
| 10 | Publicação futura | Supabase Cloud, Netlify, Registro.br/DNS, Resend (SMTP) | **Somente com sua autorização expressa** | — |
| 11 | Inteligência artificial (LLM, RAG, MCP) | Provedor de LLM (proposta: Anthropic) | TIA01–TIA10 + T01–T05 nas superfícies de IA | — |

**Regra de ouro:** uma etapa por vez → testes → documentação e changelog (`docs/changelog/`) → commit → push → só então a próxima. Decisões D01–D32 não mudam por conveniência técnica.

> Nas etapas 01 a 09 **nenhuma conta nova** é necessária: tudo roda no seu computador (Expo Web + Supabase local + caixa de e-mail de teste do Supabase, chamada Inbucket/Mailpit).

---

## 2. Etapa 00 — Ambiente e repositório

### 2.1 Instalações (feitas por você, no Windows)

#### A) Atualizar o Node.js para LTS

1. Acesse **https://nodejs.org** e baixe o instalador **LTS** para Windows (`.msi`, 64-bit).
2. Execute o instalador → *Next* → aceite a licença → mantenha as opções padrão → *Install*.
   - Na tela "Tools for Native Modules", pode deixar **desmarcado**.
3. Feche **todos** os terminais abertos (e o app do Claude, se necessário) e abra um novo PowerShell.
4. Confira:
   ```powershell
   node --version
   ```
   Deve mostrar `v22.x` ou `v24.x`.

#### B) Instalar WSL2

1. Abra o **PowerShell como Administrador** (botão Iniciar → digite "PowerShell" → clique com o botão direito → *Executar como administrador*).
2. Rode:
   ```powershell
   wsl --install
   ```
3. **Reinicie o computador** quando pedir.
4. Após reiniciar, uma janela do Ubuntu pode abrir pedindo usuário/senha Linux — crie um usuário simples (essa senha é só local, não é conta de terceiro).
5. Confira:
   ```powershell
   wsl --status
   ```
   Deve indicar "Versão padrão: 2".

> Se der erro de virtualização: entre na BIOS e habilite **Intel VT-x / AMD-V (SVM)**.

#### C) Instalar Docker Desktop

1. Acesse **https://www.docker.com/products/docker-desktop/** → *Download for Windows – AMD64*.
2. Execute o instalador → mantenha marcado **"Use WSL 2 instead of Hyper-V"** → *OK*.
3. Ao terminar, clique em *Close and restart* (ou faça logoff/logon).
4. Abra o Docker Desktop. Ele mostrará a tela de termos de uso → leia e aceite (**você** aceita, não eu).
5. **Tela de login do Docker:** é **opcional**. Clique em *Skip* / *Continue without signing in*. O Supabase local funciona sem conta Docker.
   - Se preferir criar conta Docker (útil apenas para limites de download de imagens): veja o guia 6.2.
6. Aguarde o ícone da baleia na bandeja ficar verde ("Engine running").
7. Confira:
   ```powershell
   docker version
   ```
8. Recomendado: *Settings → General* → desmarque "Start Docker Desktop when you sign in" se não quiser que ele rode sempre (você o abrirá antes de cada sessão de desenvolvimento).

#### D) (Opcional) GitHub CLI

```powershell
winget install --id GitHub.cli
```

### 2.2 Conta GitHub e repositório público

Siga o **guia 6.1** (passo a passo completo): criar conta, ativar 2FA, criar repositório **público** vazio `mette-money` (decisão de 08/12/2026: projeto aberto, com verificação de segredos em todo commit e push) e autenticar o Git no Windows.

### 2.3 Bootstrap do projeto (eu executo, com sua aprovação)

Comandos previstos no roadmap (ajustados à versão do Expo vigente):

```powershell
npx create-expo-app@latest mette-money
```
Depois, dentro de `mette-money`: instalar `@supabase/supabase-js @tanstack/react-query zustand zod`, dev-deps `supabase vitest`, dependências web do Expo, `npx supabase init`, `npx supabase start`, `npx expo start --web --localhost`.

Arquivos que criarei: estrutura `src/{components,features,domain,services,schemas,theme}`, `supabase/{migrations,tests,seed.sql}`, `netlify/functions/` (vazio, reservado), `tests/`, `docs/` (com os 2 MDX + `CHANGELOG.md`), `README.md`, `AGENTS.md`, `.env.example`, `.gitignore` reforçado, `.nvmrc`/`engines` com a versão do Node.

### 2.4 Primeiro commit

Revisar `git diff --cached`, checar segredos, commit `chore: initialize local Mette Money project`, `git remote add origin <URL do seu repo>`, `git push -u origin main`, tag `local-00`.

### 2.5 Critério de saída
- [ ] Expo abre em `localhost` no navegador
- [ ] `npx supabase status` mostra API, Studio e caixa de e-mail locais; Studio abre
- [ ] Repositório contém apenas código/documentação fictícia
- [ ] Nenhum recurso remoto (Supabase Cloud, Netlify, DNS) criado
- [ ] README explica instalação

---

## 3. Etapas 01 a 09 — Desenvolvimento local

Resumo do que será entregue em cada uma (detalhes completos no roadmap):

### Etapa 01 — Interface base
TypeScript estrito, ESLint, scripts `lint`/`typecheck`/`test`; tokens de tema (#142D27, #14634D, #34D399…); rotas login/verificação/seleção de ambiente/tabs Início·Mensal·Lançar·Cartões·Contas/configurações; componentes de moeda (inteiros em centavos), formulários, estados vazio/loading/erro. Commit `feat: establish application shell and design system`.

### Etapa 02 — Segurança multiambiente ⚠️ etapa crítica
Migrations de perfis, workspaces, membros, convites, autorizações de criação, dispositivos, desafios e eventos; `is_admin` protegido; RLS default deny; login só por convite; código por e-mail em novo navegador (usando a caixa de e-mail **local** do Supabase); prova técnica de que sessão sem dispositivo aprovado **não lê nada** — se RLS não garantir, backend Node obrigatório. **Não avança sem o gate T01–T05, T28, T29.**

> Provisionar seu usuário Master: feito diretamente no banco local por você, com procedimento privado fora do repositório.

### Etapa 03 — Livro de movimentos
Instituições, titulares, contas, categorias, BRL/USD/EUR; transações + partidas; saldo inicial como abertura; transferências atômicas com idempotência e versão. Caso de teste: 300+300 → transferência 150 → 150/450, total 600.

### Etapa 04 — Planejamento mensal
Períodos, orçamentos, recorrências, contas a pagar/receber, liquidações parciais, virada de mês com preview e geração idempotente.

### Etapa 05 — Cartões e faturas
Grupos de faturamento, cartões nomeáveis, compras rápidas/detalhadas, parcelas com distribuição de centavos, pagamento integral/parcial com rateio, antecipação. ⚠️ Antes de codificar relatórios, **você precisa confirmar a interpretação da D19 para parceladas** (competência de cada parcela no mês original).

### Etapa 06 — Conciliação, investimentos e câmbio
Snapshots, sessões de conciliação, sugestão de transferência sem confirmação automática, finalização só com diferença zero por conta; aplicações/resgates/rendimentos; cotação manual histórica.

### Etapa 07 — Dashboard e alertas
Saldo disponível, competência × caixa, projeção, orçamento restante, alertas internos; e-mails apenas para a caixa local de teste.

### Etapa 08 — Backup XLSX
Exportação completa com manifesto e checksum; importação validada (dry-run, preview, mesclar/novo/substituir), proteção contra formula injection; backup técnico PostgreSQL cifrado fora do Git.

### Etapa 09 — Homologação local
T01–T32, build `npx expo export --platform web` servido localmente, revisão de segredos, recriação do banco do zero, teste de recuperação, acessibilidade. Tag `v0.1.0-local` só com sua aprovação.

### Pontos que dependem de decisão sua ao longo do caminho
1. Local do projeto (`C:\dev\mette-money` recomendado).
2. Confirmação da D19 para parceladas (antes da etapa 05/07).
3. Propostas conservadoras da seção 14 da spec (restauração por proprietário/admin, entrada direta com 1 ambiente, bloqueio de sobrepagamento de fatura).
4. Licença open-source (antes de tornar o repositório público, se for o caso).

---

## 4. Rotina diária (a partir da etapa 01)

O projeto tem dois repositórios, lado a lado em `C:\dev`: `mette-money-app` (frontend e documentação) e `mette-money-api` (banco, RLS, RPCs e backend).

1. Abrir o Docker Desktop e esperar "Engine running".
2. Terminal 1, na pasta `C:\dev\mette-money-api`:
   ```powershell
   git switch homolog; git pull; npm run db:start
   ```
3. Terminal 2, na pasta `C:\dev\mette-money-app`:
   ```powershell
   git switch homolog; git pull; npm run web
   ```
4. Antes de abrir PR: no app `npm run lint`, `npm run typecheck`, `npm test`; na API `npm test` e `npm run db:test`.
5. Ao terminar: branch da tarefa + PR para a `homolog` (urgente: PR para a `main`). Opcional: `npm run db:stop` na API.

---

## 5. Etapa 10 — Publicação (NÃO executar agora)

Somente após a etapa 09 aprovada **e** sua autorização expressa. Ordem sugerida, com as contas necessárias:

1. Revisar limites e termos dos planos gratuitos (Supabase, Netlify, Resend).
2. **Supabase Cloud** — criar projeto(s) dev/prod → guia 6.3.
3. **Resend (SMTP)** — verificar domínio `mette.com.br` e configurar no Supabase Auth → guia 6.5.
4. **Netlify** — conectar o repositório GitHub, configurar variáveis e Functions → guia 6.4.
5. **Domínio / DNS** — apontar `money.mette.com.br` para a Netlify → guia 6.6.
6. Restringir URLs de redirecionamento do Auth, HTTPS, teste de recuperação, política de privacidade.
7. (Futuro, app nativo) **Expo/EAS**, Apple Developer e Google Play → guia 6.7.

### 5.1 Etapa 11 — Inteligência artificial (NÃO executar agora)

Somente após a etapa 10 e sua autorização expressa. Especificação na seção 16 da spec; ordem interna na seção 15.1 do roadmap.

| Capacidade | Exemplo | Tecnologia |
|---|---|---|
| A3 Sugestão de categoria | "Drogasil" → Farmácia | LLM + histórico do ambiente |
| A1 Lançamento em linguagem natural | "Paguei R$ 180 de luz pelo Itaú" → rascunho para confirmar | LLM com uso de ferramentas (tool use) |
| A5 Perguntas sobre as finanças | "Quanto gastei com mercado no trimestre?" | Consultas SQL + RAG com pgvector |
| A2 Comprovantes e faturas | Foto/PDF → rascunho de lançamentos | LLM multimodal ou OCR |
| A4 Assistente de conciliação | Explica a diferença de R$ 50 no Banco A | LLM + ferramentas de consulta |
| A6 Servidor MCP | Usar o Mette Money a partir de um assistente de IA | Model Context Protocol + OAuth |

Regra central: **a IA só cria rascunhos**; nada altera saldo sem a sua confirmação. Conta de terceiro necessária: provedor de LLM → guia 6.8.

---

## 6. Guias passo a passo das contas de terceiros

> Regras gerais para todos os guias:
> - **Você** cria a conta, define a senha e digita códigos de verificação. Eu não digito senhas, tokens ou dados de cartão.
> - Use senha única e longa, guardada em gerenciador de senhas, e **ative 2FA** sempre que disponível.
> - Chaves e senhas **nunca** vão para o GitHub, para o chat ou para arquivos `EXPO_PUBLIC_*`. Ficam no `.env` (ignorado pelo Git) ou nos painéis de variáveis das plataformas.
> - Os nomes de botões podem mudar levemente com o tempo; o fluxo geral permanece.

### 6.1 GitHub — Etapa 00 (obrigatória agora)

**Criar a conta**
1. Acesse **https://github.com/signup**.
2. Informe seu e-mail → *Continue*.
3. Crie uma senha forte → *Continue*.
4. Escolha um nome de usuário (ex.: `fernandomette`) → *Continue*.
5. Resolva a verificação anti-robô (você mesmo).
6. Digite o código enviado ao seu e-mail.
7. No questionário inicial, pode clicar em *Skip personalization*.
8. Plano: **Free** (suficiente; repositórios privados ilimitados).

**Ativar autenticação em duas etapas (2FA)** — exigida pelo roadmap
1. Clique na sua foto (canto superior direito) → **Settings**.
2. Menu lateral → **Password and authentication**.
3. Em "Two-factor authentication" → **Enable two-factor authentication**.
4. Escolha **Authenticator app**: escaneie o QR code com Google Authenticator, Microsoft Authenticator ou similar.
5. Digite o código de 6 dígitos do app → *Continue*.
6. **Baixe e guarde os Recovery codes** (arquivo `.txt`) em local seguro, fora da pasta do projeto.
7. Opcional e recomendado: em *Passkeys*, adicione uma passkey (Windows Hello).

**Ativar proteção de push contra segredos**
1. Settings → **Code security** (ou *Code security and analysis*).
2. Ative **Push protection for yourself** (bloqueia push com tokens/chaves detectados).

**Criar o repositório vazio** (decisão: público)
1. Clique no **+** (canto superior direito) → **New repository**.
2. Owner: sua conta. Repository name: `mette-money`.
3. Description (opcional): `Controle financeiro familiar — desenvolvimento local`.
4. Visibilidade: **Public** (decisão do projeto). Tudo que subir ficará visível; ver checklist no README.
5. **NÃO** marque "Add a README", ".gitignore" nem "license" (o repositório deve nascer vazio).
6. Clique **Create repository**.
7. Copie a URL HTTPS exibida, no formato `https://github.com/<seu-usuario>/mette-money.git`. É essa URL que usaremos no `git remote add origin`.

**Configurações do repositório** (Settings do repositório)
1. *General → Features*: pode desmarcar Wikis/Projects se não for usar.
2. *Code security*: ative **Secret scanning** e **Push protection** se aparecerem disponíveis (gratuitos em repositórios públicos). Ative também *Private vulnerability reporting* e *Dependabot alerts*.
3. *Branches* → **Add branch ruleset** (opcional, recomendado depois do 1º push): proteger `main` contra *force push* e exclusão.
4. **Não** conecte Netlify, Vercel ou qualquer app de deploy nesta fase.

**Autenticar o Git no Windows** (sem colocar token na URL)
1. Nome e e-mail de commit: já configurados no Git deste computador (decisão: manter o e-mail pessoal). Esse e-mail aparece publicamente nos commits. No GitHub, em Settings → Emails, **não** ative "Block command line pushes that expose my email", senão o push será recusado.
2. O Git para Windows já inclui o **Git Credential Manager**. No primeiro `git push`, abrirá uma janela do navegador → *Sign in with your browser* → faça login no GitHub → *Authorize git-ecosystem*. Pronto: a credencial fica guardada no Windows.
3. Alternativa com GitHub CLI: rode `gh auth login` → *GitHub.com* → *HTTPS* → *Yes* (autenticar Git) → *Login with a web browser* → copie o código exibido e cole na página que abrir.

### 6.2 Docker Hub — opcional
Só necessário se aparecerem erros de limite de download de imagens.
1. Acesse **https://app.docker.com/signup**.
2. Cadastre e-mail, usuário e senha (ou "Continue with GitHub").
3. Confirme o e-mail.
4. Plano: **Personal (gratuito)**.
5. No Docker Desktop: clique em *Sign in* (canto superior direito) → login pelo navegador.
6. Ative 2FA em app.docker.com → Account settings → Security.

### 6.3 Supabase Cloud — Etapa 10 (futuro)
1. Acesse **https://supabase.com/dashboard/sign-up** → **Continue with GitHub** (recomendado) → *Authorize supabase*.
2. Crie uma **Organization**: nome `Mette` → tipo *Personal* → plano **Free** → *Create organization*.
3. **New project**:
   - Name: `mette-money-dev` (depois outro `mette-money-prod`).
   - Database Password: clique em *Generate a password* e **guarde no gerenciador de senhas** (nunca no Git).
   - Region: **South America (São Paulo)**.
   - *Create new project* e aguarde ~2 min.
4. Ative 2FA: avatar → *Account preferences* → *Multi-factor authentication*.
5. *Project Settings → API*: anote **Project URL** e **publishable/anon key** (podem ir no frontend). A **service_role/secret key** fica apenas nas variáveis do backend (Netlify), nunca no bundle.
6. *Authentication → Sign In / Providers*: desative **"Allow new users to sign up"** (cadastro só por convite, D03).
7. *Authentication → URL Configuration*: Site URL `https://money.mette.com.br`; Redirect URLs apenas os domínios autorizados.
8. Vincular o projeto local (só nesta etapa): `npx supabase login` → `npx supabase link --project-ref <ref>` → `npx supabase db push` — **apenas com sua autorização**, após revisão das migrations.

### 6.4 Netlify — Etapa 10 (futuro)
1. Acesse **https://app.netlify.com/signup** → **Sign up with GitHub** → *Authorize Netlify*.
2. Responda o onboarding (uso pessoal) e escolha plano **Free/Starter**.
3. **Add new site / project → Import an existing project → GitHub**.
4. Na janela do GitHub, em *Repository access* selecione **Only select repositories → mette-money** (não dê acesso a todos) → *Install & Authorize*.
5. Configurações de build:
   - Branch: `main`
   - Build command: `npx expo export --platform web`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
6. *Site configuration → Environment variables*: cadastrar `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e as variáveis **secretas** do backend (marcar como *secret*, escopo *Functions*).
7. Antes do primeiro deploy real, considere *Deploys → Stop auto publishing* até o gate final.
8. Ative 2FA: *User settings → Security → Two-factor authentication*.

### 6.5 Resend (e-mail transacional / SMTP) — Etapa 10 (futuro)
1. Acesse **https://resend.com/signup** → cadastre-se (ou *Continue with GitHub*).
2. **Domains → Add Domain** → use um subdomínio de envio, ex.: `mail.mette.com.br` → região mais próxima disponível.
3. O Resend mostrará registros DNS (**SPF/TXT, DKIM/TXT, MX** de retorno). Copie-os para o seu provedor de DNS (guia 6.6).
4. Volte ao Resend e clique **Verify DNS Records**; aguarde status *Verified* (pode levar de minutos a horas).
5. **API Keys → Create API Key** → nome `supabase-smtp-prod` → permissão *Sending access* → restrinja ao domínio. Copie a chave **uma única vez** para o gerenciador de senhas.
6. No Supabase: *Authentication → Emails → SMTP Settings* → *Enable custom SMTP*:
   - Host `smtp.resend.com`, Port `465`, User `resend`, Password = a API key.
   - Sender email `nao-responda@mail.mette.com.br`, Sender name `Mette Money`.
7. Envie um convite de teste para um e-mail seu.
8. Ative 2FA na conta Resend (Settings → Account).

### 6.6 Domínio money.mette.com.br (DNS) — Etapa 10 (futuro)
Domínios `.com.br` são gerenciados pelo **Registro.br** (ou por outro DNS que você já use, como Cloudflare).
1. Acesse **https://registro.br** → *Entrar* → login com sua conta (CPF/CNPJ titular do domínio).
2. Ative a verificação em duas etapas da conta Registro.br, se ainda não estiver ativa.
3. Clique no domínio `mette.com.br` → **DNS** → *Editar zona* (se o DNS for do Registro.br; se for Cloudflare ou outro, edite lá).
4. Na Netlify: *Domain management → Add a domain* → `money.mette.com.br` → a Netlify mostrará o destino (ex.: `<seu-site>.netlify.app`).
5. No DNS, crie: **Tipo CNAME**, Nome `money`, Valor `<seu-site>.netlify.app` → *Salvar*.
6. Adicione também os registros do Resend (guia 6.5) — **TXT/MX para `mail`**.
7. Aguarde propagação; na Netlify clique *Verify DNS configuration* e depois *Provision certificate* (HTTPS Let's Encrypt automático).
8. Teste `https://money.mette.com.br`.

### 6.7 Futuro (app nativo) — fora do escopo atual
- **Expo (EAS)**: https://expo.dev/signup → plano gratuito → `npx eas login`.
- **Apple Developer Program**: requer Apple ID com 2FA e anuidade (USD 99) — inscrição feita por você.
- **Google Play Console**: taxa única (USD 25) — cadastro e verificação de identidade feitos por você.

### 6.8 Provedor de LLM (Anthropic / Claude API) — Etapa 11 (futuro)

> Só na etapa 11. A API é paga por uso; o passo de limites de gasto é obrigatório.

1. Acesse **https://console.anthropic.com** → *Sign up* → e-mail ou conta Google → confirme o e-mail.
2. Crie uma **Organization** (ex.: `Mette`) e, se oferecido, um **Workspace** separado para o projeto (ex.: `mette-money-dev`).
3. Antes de qualquer chave: **Settings → Limits/Billing** → defina um **limite mensal de gasto** baixo (ex.: USD 10) e alertas por e-mail. Adicionar crédito/cartão é feito por você.
4. Leia os termos de uso de dados (retenção e não uso para treinamento) e registre a conclusão na spec (IA04).
5. **API Keys → Create Key** → nome `mette-money-dev-backend`, restrita ao workspace do projeto. A chave aparece **uma única vez**: guarde no gerenciador de senhas.
6. Desenvolvimento local: coloque a chave apenas no `.env` do `mette-money-api` como `ANTHROPIC_API_KEY` (sem prefixo `EXPO_PUBLIC_`). Produção: variável **secreta** da Netlify com escopo *Functions*.
7. Ative 2FA na conta do console.
8. Se a chave vazar: revogue em *API Keys* imediatamente e crie outra. O verificador de segredos do repositório deve bloquear chaves no commit/push.

---

## 7. Controle de execução

| Etapa | Status | Evidência | Commit/Tag |
|---|---|---|---|
| Pré-req: Node LTS | Concluído (Node 24.22.3, npm 11.19.1) | `node --version` | — |
| Pré-req: GitHub CLI | Concluído (gh 2.106.1, logado como fernandomette) | `gh --version` | — |
| Pré-req: WSL2 + Docker | Concluído (WSL 3.0.5, Docker 29.10.1) | `docker version` com Server | — |
| Pré-req: GitHub + 2FA + repo público | Concluído (fernandomette/mette-money, gh logado) | URL do repo | — |
| Separação em dois repositórios | Concluído (14/12/2026): `mette-money-app` (renomeado) e `mette-money-api` (novo), branches `main` e `homolog` protegidas, quadro Kanban único. Publicado na `main` pelos releases app #44 e API #56 | Rulesets, quadro e releases no GitHub | — |
| 00 | **Concluída** (14/12/2026): Expo Web, Supabase local, GitHub público, verificador de segredos | Setup reproduzível + push | `local-00` |
| 01 | Não iniciada | Navegação e testes base | `local-01` |
| 02 | Não iniciada | Gate de segurança | `local-02` |
| 03 | Não iniciada | Livro consistente | `local-03` |
| 04 | Não iniciada | Planejamento sem duplicidade | `local-04` |
| 05 | Não iniciada | Faturas e parcelas | `local-05` |
| 06 | Não iniciada | Conciliação zero por conta | `local-06` |
| 07 | Não iniciada | Indicadores conferidos | `local-07` |
| 08 | Não iniciada | Round-trip XLSX | `local-08` |
| 09 | Não iniciada | Homologação | `v0.1.0-local` |

### Próximo passo imediato
1. Iniciar a Etapa 01 pelo quadro Kanban (coluna Para Fazer), a partir da branch `homolog` do `mette-money-app`.
2. Próximo release `homolog -> main` do app inclui o PR #45 (um único `.env`).
