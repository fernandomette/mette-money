### Etapa 01 — Telas de acesso: login, recuperação, convite e verificação (15/12/2026)

- Rotas reorganizadas em grupos (mesmo commit do card #15): a raiz `src/app/_layout.tsx` virou um `Stack` e as telas com barra de abas foram para `src/app/(tabs)/`. As URLs não mudam. Assim, rotas fora das abas não são mais redirecionadas para `/`.
- Grupo novo `src/app/(acesso)/`: `/login`, `/recover`, `/invite` e `/verify`, em tela cheia, sem barra de abas e sem nenhum dado financeiro (spec seções 3, 10.1 e 11). As telas ficam em `src/features/acesso/` e a moldura comum (`TelaAcesso`) traz o título como `h1`. Os links de texto usam o `Link` do Expo Router (na web viram `<a>` e abrem com Enter) e têm 44px de altura.
- Estados, todos só visuais e com dados fictícios (`src/features/acesso/dados-ficticios.ts`):
  - **login**: usuário inativo (`inativo@exemplo.com`), e-mail ou senha incorretos (`invalido@exemplo.com`, sem dizer qual dos dois está errado), sessão expirada e senha redefinida.
  - **recover**: pedido de link com resposta neutra (não revela se o e-mail tem conta), senha nova, link expirado e link inválido.
  - **invite**: convite válido com senha e confirmação, convite expirado e convite inválido.
  - **verify** ("Novo dispositivo"): código incorreto (`000000`), código expirado (`111111`) e reenvio, que mostra uma confirmação e deixa o botão em espera por 30 s.
  - Cada estado também abre direto pela URL (`?estado=expirado`). Isso existe só na Etapa 01 para revisão e testes, e a URL não carrega token nenhum.
- Formulários validados com Zod (`src/features/acesso/schemas.ts`), via `useZodForm` e `FormErrorSummary`. O e-mail é normalizado para minúsculas. A senha nova tem no mínimo 8 caracteres e a confirmação precisa ser igual. O código tem 6 números (aceita espaço ao colar).
- Fluxo: login → verify → `/`. O card #15 troca esse destino para `/workspaces`.
- Testes: `src/features/acesso/schemas.test.ts` e `telas-acesso.test.tsx` (jsdom), com 33 testes; `e2e/acesso.spec.ts`, com 18 cenários em celular e desktop, sem teste pulado.
