/**
 * Teste de CONTRATO do adaptador de backend (card #18).
 *
 * Suíte reutilizável: as fixtures rodam hoje; na Etapa 02 a implementação Supabase roda a mesma
 * suíte contra a API local (com os usuários fictícios do seed), provando que a tela recebe o
 * mesmo comportamento. Inclui o isolamento entre ambientes (base dos testes T01–T05 da spec).
 */
import { describe, expect, it } from 'vitest';

import { AppError, isAppError } from '@/domain/errors';

import type { BackendAdapter } from '../backend/types';

/** Cenário fictício que toda implementação precisa preparar. */
export const contractScenario = {
  /** Pessoa A: proprietária de `workspaceA`, membro inativo de `workspaceInactive`. */
  userA: 'ficticio-contrato-a',
  /** Pessoa B: proprietária de `workspaceB`. Sem autorização para criar ambiente. */
  userB: 'ficticio-contrato-b',
  workspaceA: 'ficticio-contrato-ambiente-a',
  workspaceB: 'ficticio-contrato-ambiente-b',
  workspaceInactive: 'ficticio-contrato-ambiente-inativo',
} as const;

export type BackendContractHarness = {
  backend: BackendAdapter;
  /** Abre a sessão de uma das pessoas do cenário (ou fecha, com `null`). */
  signIn(userId: string | null): Promise<void>;
};

async function expectAppError(promise: Promise<unknown>, kind: AppError['kind']) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(isAppError(error)).toBe(true);
  expect((error as AppError).kind).toBe(kind);
}

export function describeBackendContract(name: string, setup: () => Promise<BackendContractHarness>) {
  const s = contractScenario;

  describe(`contrato BackendAdapter: ${name}`, () => {
    it('sem sessão: unauthenticated', async () => {
      const { backend, signIn } = await setup();
      await signIn(null);
      await expectAppError(backend.listWorkspaces(), 'unauthenticated');
    });

    it('lista só os vínculos da pessoa logada (isolamento)', async () => {
      const { backend, signIn } = await setup();
      await signIn(s.userA);
      const idsA = (await backend.listWorkspaces()).map((m) => m.workspace.id).sort();
      expect(idsA).toEqual([s.workspaceA, s.workspaceInactive].sort());

      await signIn(s.userB);
      const idsB = (await backend.listWorkspaces()).map((m) => m.workspace.id);
      expect(idsB).toEqual([s.workspaceB]);
    });

    it('informa o status de cada vínculo', async () => {
      const { backend, signIn } = await setup();
      await signIn(s.userA);
      const list = await backend.listWorkspaces();
      expect(list.find((m) => m.workspace.id === s.workspaceInactive)?.status).toBe('inactive');
      expect(list.find((m) => m.workspace.id === s.workspaceA)?.role).toBe('owner');
    });

    it('cria ambiente para quem tem autorização, como proprietário', async () => {
      const { backend, signIn } = await setup();
      await signIn(s.userA);
      const created = await backend.createWorkspace({
        name: 'Ambiente criado no teste',
        type: 'pessoal',
        baseCurrency: 'USD',
        timezone: 'America/New_York',
      });
      expect(created.role).toBe('owner');
      expect(created.workspace.baseCurrency).toBe('USD');
      expect((await backend.listWorkspaces()).map((m) => m.workspace.id)).toContain(created.workspace.id);

      // O ambiente novo não aparece para outra pessoa.
      await signIn(s.userB);
      expect((await backend.listWorkspaces()).map((m) => m.workspace.id)).not.toContain(created.workspace.id);
    });

    it('recusa criação sem autorização e dados inválidos', async () => {
      const { backend, signIn } = await setup();
      const input = { name: 'Qualquer', type: 'familiar', baseCurrency: 'BRL', timezone: 'UTC' } as const;
      await signIn(s.userB);
      await expectAppError(backend.createWorkspace(input), 'forbidden');
      await signIn(s.userA);
      await expectAppError(backend.createWorkspace({ ...input, name: '   ' }), 'validation');
    });
  });
}
