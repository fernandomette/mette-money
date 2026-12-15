import { describe, expect, it } from 'vitest';

import { createWorkspaceInputSchema, membershipListSchema, type MembershipRow } from './workspace';

// Linha fictícia no formato do banco (snake_case).
const row: MembershipRow = {
  role: 'owner',
  status: 'active',
  workspace: {
    id: 'ficticio-ambiente-1',
    name: 'Financeiro familiar',
    type: 'familiar',
    base_currency: 'BRL',
    timezone: 'America/Sao_Paulo',
    status: 'active',
  },
};

describe('membershipListSchema', () => {
  it('converte o formato do banco para o domínio', () => {
    expect(membershipListSchema.parse([row])).toEqual([
      {
        role: 'owner',
        status: 'active',
        workspace: {
          id: 'ficticio-ambiente-1',
          name: 'Financeiro familiar',
          type: 'familiar',
          baseCurrency: 'BRL',
          timezone: 'America/Sao_Paulo',
          status: 'active',
        },
      },
    ]);
  });

  it('recusa resposta fora do formato', () => {
    const wrongCurrency = { ...row, workspace: { ...row.workspace, base_currency: 'XYZ' } };
    const wrongRole = { ...row, role: 'master' };
    const wrongZone = { ...row, workspace: { ...row.workspace, timezone: 'Lua/Base' } };
    for (const bad of [wrongCurrency, wrongRole, wrongZone, { role: 'owner' }, null]) {
      expect(membershipListSchema.safeParse([bad]).success).toBe(false);
    }
  });
});

describe('createWorkspaceInputSchema', () => {
  it('apara o nome e exige os campos', () => {
    const parsed = createWorkspaceInputSchema.parse({
      name: '  Casa  ',
      type: 'pessoal',
      baseCurrency: 'EUR',
      timezone: 'Europe/Lisbon',
    });
    expect(parsed.name).toBe('Casa');
    expect(
      createWorkspaceInputSchema.safeParse({ name: '   ', type: 'pessoal', baseCurrency: 'BRL', timezone: 'UTC' })
        .success,
    ).toBe(false);
  });
});
