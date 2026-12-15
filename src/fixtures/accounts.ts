/**
 * DADOS FICTÍCIOS — contas do ambiente `ficticio-familiar` (Etapa 01). Nenhum dado real:
 * bancos "A/B/C" e valores inventados, escolhidos para o total bater com o protótipo 10.2.
 */
import type { Money } from '@/domain/money';

import { brl } from './money';

export type FixtureAccount = {
  id: string;
  name: string;
  kind: 'corrente' | 'poupanca' | 'investimento';
  balance: Money;
  /** Entra no "Saldo disponível"? Investimentos não entram (spec seção 6). */
  includeInAvailable: boolean;
};

export const accounts: readonly FixtureAccount[] = [
  { id: 'ficticio-banco-a', name: 'Banco A', kind: 'corrente', balance: brl(420000n), includeInAvailable: true },
  { id: 'ficticio-banco-b', name: 'Banco B', kind: 'corrente', balance: brl(310000n), includeInAvailable: true },
  { id: 'ficticio-banco-c', name: 'Banco C', kind: 'poupanca', balance: brl(115000n), includeInAvailable: true },
  {
    id: 'ficticio-reserva',
    name: 'Reserva de emergência',
    kind: 'investimento',
    balance: brl(1200000n),
    includeInAvailable: false,
  },
];
