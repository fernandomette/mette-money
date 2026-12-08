# Política de segurança

## Reportar uma vulnerabilidade

Se você encontrou uma falha de segurança no Mette Money, **não abra uma issue pública**.
Use o recurso **"Report a vulnerability"** na aba *Security* deste repositório (GitHub Private Vulnerability Reporting).

Inclua, se possível: descrição, passos para reproduzir, impacto e versão/commit afetados.

## Escopo

O projeto está em desenvolvimento local (versões `0.x`). Não há instância pública em produção.
Nenhum dado real, credencial ou chave deve existir neste repositório; se encontrar algum, reporte imediatamente.

## Práticas adotadas

- Repositório público com verificação automática de segredos em todo commit e push (`scripts/check-secrets.mjs`, `.githooks/`).
- Chaves e senhas apenas em `.env.local` (ignorado) ou nos painéis das plataformas.
- Dados de exemplo somente fictícios.
- Segurança baseada em controles verificáveis (RLS, autorização no servidor, testes de isolamento), não em ocultar o código.
