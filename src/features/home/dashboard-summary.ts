/**
 * Resumo do Início (protótipo 10.2), calculado a partir das contas, do planejamento e das faturas.
 * Os totais não são digitados: são somas em centavos (módulo de dinheiro), para o Início sempre
 * bater com as abas Mensal, Cartões e Contas.
 *
 * Projeção de caixa (spec seção 4) = saldo disponível + recebimentos pendentes
 * - saídas pendentes (contas do mês, pendências anteriores e faturas em aberto).
 */
import { add, subtract, sum, type Money } from '@/domain/money';
import type {
  FixtureAccount,
  FixtureBillingGroup,
  FixtureExpense,
  FixtureExpenseGroup,
} from '@/fixtures';
import { invoiceTotal } from '@/fixtures';

export type DashboardInput = {
  accounts: readonly FixtureAccount[];
  expenseGroups: readonly FixtureExpenseGroup[];
  previousPending: readonly FixtureExpense[];
  revenues: readonly FixtureExpense[];
  billingGroups: readonly FixtureBillingGroup[];
};

export type DashboardSummary = {
  available: Money;
  availableAccounts: number;
  hiddenInvestments: number;
  revenuesReceived: Money;
  revenuesExpected: Money;
  expensesPaid: Money;
  invoicesPending: Money;
  projected: Money;
};

const isOpen = (expense: FixtureExpense) => expense.status === 'pendente' || expense.status === 'vencido';
const amounts = (list: readonly FixtureExpense[]) => list.map((item) => item.amount);

export function dashboardSummary(input: DashboardInput): DashboardSummary {
  const availableList = input.accounts.filter((account) => account.includeInAvailable);
  const available = sum(
    availableList.map((account) => account.balance),
    'BRL',
  );

  const expenses = input.expenseGroups.flatMap((group) => group.expenses);
  const paidDirectly = input.expenseGroups.flatMap((group) => group.budgets.map((budget) => budget.paidDirectly));
  const expensesPaid = sum([...amounts(expenses.filter((e) => e.status === 'pago')), ...paidDirectly], 'BRL');

  const invoicesPending = sum(input.billingGroups.map(invoiceTotal), 'BRL');
  const pendingIn = sum(amounts(input.revenues.filter(isOpen)), 'BRL');
  const pendingOut = sum(
    [...amounts(expenses.filter(isOpen)), ...amounts(input.previousPending.filter(isOpen)), invoicesPending],
    'BRL',
  );

  return {
    available,
    availableAccounts: availableList.length,
    hiddenInvestments: input.accounts.filter((account) => account.kind === 'investimento').length,
    revenuesReceived: sum(amounts(input.revenues.filter((r) => r.status === 'recebido')), 'BRL'),
    revenuesExpected: sum(amounts(input.revenues), 'BRL'),
    expensesPaid,
    invoicesPending,
    projected: subtract(add(available, pendingIn), pendingOut),
  };
}
