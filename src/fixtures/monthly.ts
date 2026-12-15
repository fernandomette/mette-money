/**
 * DADOS FICTÍCIOS — planejamento de dezembro/2026 do ambiente `ficticio-familiar` (Etapa 01),
 * no formato do protótipo 10.2 (Planejamento mensal e Receitas). Nenhum dado real.
 */
import type { Money } from '@/domain/money';

import { brl } from './money';

export type FixtureStatus = 'pago' | 'pendente' | 'vencido' | 'recebido';

export type FixtureExpense = {
  id: string;
  name: string;
  amount: Money;
  status: FixtureStatus;
  /** Linha de apoio ("Vence 15/12"). */
  detail?: string;
};

/** Categoria com orçamento: o que foi gasto no cartão e pago direto consome o mesmo orçamento. */
export type FixtureBudget = {
  id: string;
  name: string;
  budget: Money;
  onCard: Money;
  paidDirectly: Money;
};

export type FixtureExpenseGroup = {
  id: string;
  title: string;
  expenses: readonly FixtureExpense[];
  budgets: readonly FixtureBudget[];
};

export const expenseGroups: readonly FixtureExpenseGroup[] = [
  {
    id: 'ficticio-apartamento',
    title: 'Apartamento',
    expenses: [
      { id: 'ficticio-condominio', name: 'Condomínio', amount: brl(48000n), status: 'pago', detail: 'Pago em 05/12' },
      { id: 'ficticio-energia', name: 'Energia', amount: brl(18000n), status: 'pendente', detail: 'Vence 15/12' },
    ],
    budgets: [
      {
        id: 'ficticio-comida-limpeza',
        name: 'Comida e Limpeza',
        budget: brl(120000n),
        onCard: brl(80000n),
        paidDirectly: brl(20000n),
      },
    ],
  },
];

/** Obrigações de meses anteriores ainda abertas: aparecem uma vez, sem duplicar (spec seção 4). */
export const previousPending: readonly FixtureExpense[] = [
  { id: 'ficticio-internet-nov', name: 'Internet (novembro)', amount: brl(12000n), status: 'vencido', detail: 'Venceu 10/11' },
];

export const revenues: readonly FixtureExpense[] = [
  { id: 'ficticio-salario', name: 'Salário', amount: brl(600000n), status: 'recebido', detail: 'Recebido em 05/12' },
  { id: 'ficticio-extra', name: 'Receita extra', amount: brl(120000n), status: 'pendente', detail: 'Previsto 20/12' },
];

/** Categorias para o formulário "Lançar". */
export const categories = [
  { value: 'ficticio-apartamento', label: 'Apartamento' },
  { value: 'ficticio-comida-limpeza', label: 'Comida e Limpeza' },
  { value: 'ficticio-combustivel', label: 'Combustível' },
  { value: 'ficticio-farmacia', label: 'Farmácia' },
  { value: 'ficticio-salario', label: 'Salário' },
] as const;
