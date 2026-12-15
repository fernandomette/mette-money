/**
 * DADOS FICTÍCIOS — cartões do ambiente `ficticio-familiar` (Etapa 01), no formato do protótipo
 * 10.3: banco/titular → grupo de faturamento → cartões nomeáveis. Bancos "X/Y" inventados.
 * O total da fatura não é guardado: é a soma dos cartões (ver `invoiceTotal`).
 */
import { sum, type Money } from '@/domain/money';

import { brl } from './money';

export type FixtureCard = { id: string; name: string; pending: Money };

export type FixtureBillingGroup = {
  id: string;
  /** "Banco X · Titular A" */
  title: string;
  /** Data de vencimento da fatura, já no formato da tela ("20/12"). */
  dueDate: string;
  cards: readonly FixtureCard[];
};

export const billingGroups: readonly FixtureBillingGroup[] = [
  {
    id: 'ficticio-grupo-x',
    title: 'Banco X · Titular A',
    dueDate: '20/12',
    cards: [
      { id: 'ficticio-cartao-principal', name: 'Principal', pending: brl(72000n) },
      { id: 'ficticio-cartao-online', name: 'Compras online', pending: brl(45000n) },
      { id: 'ficticio-cartao-adicional-1', name: 'Adicional 01', pending: brl(80000n) },
      { id: 'ficticio-cartao-adicional-2', name: 'Adicional 02', pending: brl(23000n) },
    ],
  },
  {
    id: 'ficticio-grupo-y',
    title: 'Banco Y · Titular A',
    dueDate: '05/01',
    cards: [{ id: 'ficticio-cartao-y', name: 'Principal', pending: brl(53000n) }],
  },
];

/** Fatura consolidada do grupo: soma do pendente de cada cartão. */
export function invoiceTotal(group: FixtureBillingGroup): Money {
  return sum(
    group.cards.map((card) => card.pending),
    'BRL',
  );
}
