/**
 * DADOS FICTÍCIOS — fixtures da Etapa 01 (card #19). Importe daqui: `import { contasFicticias } from '@/fixtures'`.
 *
 * - Nada aqui representa pessoas, bancos, contas ou valores reais; os valores vêm das maquetes da spec.
 * - Todo id começa com `ficticio-` e todo e-mail termina em `@exemplo.com` (`fixtures.test.ts` confere).
 * - Valores em `Money` (centavos em `bigint`) de `@/domain/money`; totais são sempre somados, nunca
 *   escritos à mão.
 * - Só telas de maquete e adaptadores fictícios usam este módulo. O ESLint impede `src/domain` e
 *   `src/services` de importá-lo, e ele sai dos fluxos protegidos na Etapa 02.
 */
import { sum, type Money } from '@/domain/money';

import { contasFicticias } from './contas';
import { cartoesFicticios } from './cartoes';
import type { IdFicticio } from './tipos';

export * from './ambientes';
export * from './cartoes';
export * from './categorias';
export * from './contas';
export type * from './tipos';

/** Soma dos saldos iniciais das contas do ambiente que entram no disponível. */
export function saldoDisponivelFicticio(ambienteId: IdFicticio): Money {
  return sum(
    contasFicticias
      .filter((conta) => conta.ambienteId === ambienteId && conta.incluirNoDisponivel)
      .map((conta) => conta.saldoInicial),
    'BRL',
  );
}

/** Total pendente de uma fatura: a soma do pendente de cada cartão do grupo. */
export function totalDaFaturaFicticia(grupoId: IdFicticio): Money {
  return sum(
    cartoesFicticios.filter((cartao) => cartao.grupoId === grupoId).map((cartao) => cartao.pendenteNoCiclo),
    'BRL',
  );
}
