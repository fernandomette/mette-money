import { describe, expect, it } from 'vitest';

import { decideWorkspaceEntry } from '@/domain/workspace';

import { resolveWorkspaceScenarioName, workspaceScenarios } from './workspaces';

describe('fixtures de ambientes (fictícias)', () => {
  it('cada cenário leva à entrada que o nome promete', () => {
    const entrada = (nome: keyof typeof workspaceScenarios) => decideWorkspaceEntry(workspaceScenarios[nome]).kind;
    expect(entrada('varios')).toBe('escolher');
    expect(entrada('um')).toBe('entrar-direto');
    expect(entrada('nenhum')).toBe('aguardar-convite');
    expect(entrada('nenhum-autorizado')).toBe('aguardar-convite');
    expect(entrada('bloqueado')).toBe('bloqueado');
    expect(entrada('usuario-inativo')).toBe('bloqueado');
  });

  it('ids são marcados como fictícios', () => {
    for (const cenario of Object.values(workspaceScenarios)) {
      for (const vinculo of cenario.memberships) expect(vinculo.workspaceId).toMatch(/^ficticio-/);
    }
  });

  it('cenário ausente, repetido ou desconhecido cai no padrão', () => {
    expect(resolveWorkspaceScenarioName(undefined)).toBe('varios');
    expect(resolveWorkspaceScenarioName('xyz')).toBe('varios');
    expect(resolveWorkspaceScenarioName(['um', 'nenhum'])).toBe('um');
    expect(resolveWorkspaceScenarioName('nenhum')).toBe('nenhum');
  });
});
