import { describe, expect, it } from 'vitest';

import { decideWorkspaceEntry, type WorkspaceMembership } from './entry';

// Vínculos de teste: só dados fictícios.
const vinculo = (id: string, extra: Partial<WorkspaceMembership> = {}): WorkspaceMembership => ({
  workspaceId: id,
  workspaceName: `Ambiente ${id}`,
  role: 'membro',
  status: 'ativo',
  workspaceStatus: 'ativo',
  ...extra,
});

describe('decideWorkspaceEntry', () => {
  it('zero vínculos: aguarda convite', () => {
    expect(decideWorkspaceEntry({ userStatus: 'ativo', memberships: [] })).toEqual({ kind: 'aguardar-convite' });
  });

  it('um vínculo ativo: entra direto', () => {
    const entrada = decideWorkspaceEntry({ userStatus: 'ativo', memberships: [vinculo('a')] });
    expect(entrada).toEqual({ kind: 'entrar-direto', workspace: vinculo('a') });
  });

  it('vários vínculos ativos: sempre escolher', () => {
    const entrada = decideWorkspaceEntry({ userStatus: 'ativo', memberships: [vinculo('a'), vinculo('b')] });
    expect(entrada).toEqual({ kind: 'escolher', workspaces: [vinculo('a'), vinculo('b')] });
  });

  it('ignora vínculos e ambientes inativos na contagem', () => {
    const entrada = decideWorkspaceEntry({
      userStatus: 'ativo',
      memberships: [vinculo('a'), vinculo('b', { status: 'inativo' }), vinculo('c', { workspaceStatus: 'inativo' })],
    });
    expect(entrada).toEqual({ kind: 'entrar-direto', workspace: vinculo('a') });
  });

  it('usuário inativo é bloqueado mesmo com vínculos ativos', () => {
    const entrada = decideWorkspaceEntry({ userStatus: 'inativo', memberships: [vinculo('a'), vinculo('b')] });
    expect(entrada).toEqual({ kind: 'bloqueado', reason: 'usuario' });
  });

  it('só vínculos bloqueados: mostra acesso inativo com o motivo', () => {
    expect(
      decideWorkspaceEntry({ userStatus: 'ativo', memberships: [vinculo('a', { status: 'inativo' })] }),
    ).toEqual({ kind: 'bloqueado', reason: 'vinculo' });
    expect(
      decideWorkspaceEntry({ userStatus: 'ativo', memberships: [vinculo('a', { workspaceStatus: 'inativo' })] }),
    ).toEqual({ kind: 'bloqueado', reason: 'ambiente' });
  });
});
