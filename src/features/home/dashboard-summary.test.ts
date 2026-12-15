import { describe, expect, it } from 'vitest';

import { formatMoney } from '@/domain/money';
import { accounts, billingGroups, expenseGroups, previousPending, revenues } from '@/fixtures';

import { dashboardSummary } from './dashboard-summary';

describe('resumo do Início (fixtures fictícias)', () => {
  const summary = dashboardSummary({ accounts, billingGroups, expenseGroups, previousPending, revenues });
  const shown = (key: keyof typeof summary) => {
    const value = summary[key];
    // formatMoney usa espaço que não quebra linha (U+00A0) depois do "R$"; aqui vira espaço comum.
    return typeof value === 'number' ? value : formatMoney(value).replace(' ', ' ');
  };

  it('soma só as contas que entram no disponível (investimento fica de fora)', () => {
    expect(shown('available')).toBe('R$ 8.450,00');
    expect(summary.availableAccounts).toBe(3);
    expect(summary.hiddenInvestments).toBe(1);
  });

  it('bate receitas, despesas pagas e faturas com as outras abas', () => {
    expect(shown('revenuesReceived')).toBe('R$ 6.000,00');
    expect(shown('revenuesExpected')).toBe('R$ 7.200,00');
    // Condomínio (480) + Comida e Limpeza paga direto (200).
    expect(shown('expensesPaid')).toBe('R$ 680,00');
    // Banco X (720 + 450 + 800 + 230) + Banco Y (530).
    expect(shown('invoicesPending')).toBe('R$ 2.730,00');
  });

  it('projeta o caixa: disponível + a receber - a pagar (inclui atrasadas e faturas)', () => {
    // 8.450 + 1.200 - (180 energia + 120 internet de novembro + 2.730 faturas) = 6.620
    expect(shown('projected')).toBe('R$ 6.620,00');
  });
});
