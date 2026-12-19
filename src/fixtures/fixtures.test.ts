import { describe, expect, it } from 'vitest';

import {
  accounts,
  activeWorkspace,
  billingGroups,
  expenseGroups,
  findWorkspace,
  previousPending,
  revenues,
} from '@/fixtures';
import { workspaceScenarios } from '@/fixtures/workspaces';

// Garante que as fixtures continuam claramente fictícias (roadmap seção 3, item 6).
describe('fixtures fictícias', () => {
  const ids = [
    activeWorkspace.id,
    ...accounts.map((a) => a.id),
    ...billingGroups.flatMap((g) => [g.id, ...g.cards.map((c) => c.id)]),
    ...expenseGroups.flatMap((g) => [g.id, ...g.expenses.map((e) => e.id), ...g.budgets.map((b) => b.id)]),
    ...previousPending.map((e) => e.id),
    ...revenues.map((r) => r.id),
  ];

  it('todos os ids começam com "ficticio-" e não se repetem', () => {
    for (const id of ids) expect(id).toMatch(/^ficticio-/);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('dinheiro sempre em centavos BRL (bigint), nunca número com vírgula', () => {
    const values = [
      ...accounts.map((a) => a.balance),
      ...billingGroups.flatMap((g) => g.cards.map((c) => c.pending)),
      ...revenues.map((r) => r.amount),
    ];
    for (const value of values) {
      expect(typeof value.amount).toBe('bigint');
      expect(value.currency).toBe('BRL');
    }
  });

  it('o ambiente aberto é um dos vínculos da tela de ambientes, com o mesmo nome', () => {
    expect(workspaceScenarios.varios.memberships).toContainEqual(
      expect.objectContaining({ workspaceId: activeWorkspace.id, workspaceName: activeWorkspace.name }),
    );
  });

  it('encontra o ambiente pelo id e devolve undefined para id desconhecido', () => {
    expect(findWorkspace('ficticio-familia')?.name).toBe('Financeiro familiar');
    expect(findWorkspace('outro')).toBeUndefined();
    expect(findWorkspace(undefined)).toBeUndefined();
  });
});
