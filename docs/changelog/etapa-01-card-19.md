### Etapa 01 — Fixtures fictícias (15/12/2026)

- `src/fixtures/`: dados de exemplo das maquetes da spec (seção 10), importados de `@/fixtures`. Ambientes "Financeiro familiar" e "Outro ambiente" (sem dados), Usuário A e B (`@exemplo.com`), contas Banco A/B/C (R$ 300,00 cada) e uma conta de investimentos oculta, grupos de fatura Revolut · Titular A (4 cartões, R$ 2.200,00) e C6 · Titular A (R$ 530,00), e as categorias Apartamento, Comida e Limpeza, Empresarial / MEI, Combustível, Farmácia e Outros.
- Marcação de fictício: cabeçalho "DADOS FICTÍCIOS" em cada arquivo, ids com prefixo `ficticio-` e valores em `Money` (centavos em `bigint`). Totais são somados por `saldoDisponivelFicticio` e `totalDaFaturaFicticia`, nunca escritos à mão.
- `src/fixtures/fixtures.test.ts`: confere prefixo dos ids, e-mails só em `exemplo.com`, nenhuma sequência longa de dígitos (número de cartão ou documento colado por engano), referências válidas, moeda BRL e totais iguais aos das maquetes.
- ESLint: `src/domain` e `src/services` não podem importar `@/fixtures`.
- A remoção do template do Expo (o restante do card #19) vem em um segundo PR, depois dos cards #14 e #16.
