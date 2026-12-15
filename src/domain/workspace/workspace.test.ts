import { describe, expect, it } from 'vitest';

import {
  canOpenWorkspace,
  decideWorkspaceEntry,
  isWorkspaceAdmin,
  type AccessStatus,
  type WorkspaceMembership,
  type WorkspaceRole,
} from './index';

// Dados fictícios só para o teste.
function membership(
  id: string,
  { status = 'active', workspaceStatus = 'active', role = 'member' }: {
    status?: AccessStatus;
    workspaceStatus?: AccessStatus;
    role?: WorkspaceRole;
  } = {},
): WorkspaceMembership {
  return {
    workspace: {
      id,
      name: `Ambiente ${id}`,
      type: 'familiar',
      baseCurrency: 'BRL',
      timezone: 'America/Sao_Paulo',
      status: workspaceStatus,
    },
    role,
    status,
  };
}

describe('decideWorkspaceEntry', () => {
  it('sem vínculos: aguardar convite', () => {
    expect(decideWorkspaceEntry([])).toEqual({ kind: 'none' });
  });

  it('um vínculo ativo: entrada direta', () => {
    expect(decideWorkspaceEntry([membership('a')])).toEqual({ kind: 'single', workspaceId: 'a' });
  });

  it('vários vínculos ativos: sempre escolher', () => {
    expect(decideWorkspaceEntry([membership('a'), membership('b')])).toEqual({
      kind: 'choose',
      workspaceIds: ['a', 'b'],
    });
  });

  it('ignora vínculo inativo e ambiente inativo', () => {
    const list = [
      membership('a', { status: 'inactive' }),
      membership('b', { workspaceStatus: 'inactive' }),
      membership('c'),
    ];
    expect(decideWorkspaceEntry(list)).toEqual({ kind: 'single', workspaceId: 'c' });
    expect(decideWorkspaceEntry(list.slice(0, 2))).toEqual({ kind: 'none' });
  });
});

describe('canOpenWorkspace', () => {
  const list = [membership('a'), membership('b', { status: 'inactive' })];

  it('libera só ambientes com vínculo ativo', () => {
    expect(canOpenWorkspace(list, 'a')).toBe(true);
    expect(canOpenWorkspace(list, 'b')).toBe(false);
    expect(canOpenWorkspace(list, 'de-outra-pessoa')).toBe(false);
  });
});

describe('isWorkspaceAdmin', () => {
  it('proprietário e admin administram; membro não', () => {
    expect(isWorkspaceAdmin(membership('a', { role: 'owner' }))).toBe(true);
    expect(isWorkspaceAdmin(membership('a', { role: 'admin' }))).toBe(true);
    expect(isWorkspaceAdmin(membership('a'))).toBe(false);
  });
});
