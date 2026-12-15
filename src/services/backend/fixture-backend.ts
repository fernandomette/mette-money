/**
 * Backend FICTÍCIO em memória (Etapa 01: ainda não há tabelas na API).
 *
 * Comporta-se como a API vai se comportar: descobre o usuário pela sessão (nunca por parâmetro),
 * só devolve ambientes em que ele tem vínculo, valida a resposta com o mesmo Zod da API real e
 * converte falhas em `AppError`. `simulate` permite mostrar os estados de tela (carregando, erro,
 * sem conexão...) sem precisar de rede.
 */
import { AppError, type AppErrorKind } from '@/domain/errors';
import type { WorkspaceMembership } from '@/domain/workspace';
import { createWorkspaceInputSchema, membershipListSchema, type MembershipRow } from '@/schemas/workspace';

import type { FixtureData, FixtureMembershipRow, FixtureWorkspaceRow } from '../fixtures/types';
import type { SessionAdapter } from '../session/types';
import type { BackendAdapter } from './types';

export type FixtureSimulation = {
  /** Atraso artificial em milissegundos (para ver o "carregando"). */
  readonly delayMs?: number;
  /** Faz toda chamada falhar com este tipo de erro. */
  readonly failure?: AppErrorKind | null;
};

export interface FixtureBackendAdapter extends BackendAdapter {
  setSimulation(simulation: FixtureSimulation): void;
}

export type FixtureBackendOptions = {
  readonly data: FixtureData;
  readonly session: SessionAdapter;
  readonly simulate?: FixtureSimulation;
};

export function createFixtureBackend({ data, session, simulate = {} }: FixtureBackendOptions): FixtureBackendAdapter {
  // Cópia própria: criar ambientes numa instância não altera os dados de outra (nem os de teste).
  const workspaces: FixtureWorkspaceRow[] = data.workspaces.map((w) => ({ ...w }));
  const memberships: FixtureMembershipRow[] = data.memberships.map((m) => ({ ...m }));
  let simulation = simulate;
  let nextId = 1;

  async function begin() {
    if (simulation.delayMs) await new Promise((resolve) => setTimeout(resolve, simulation.delayMs));
    if (simulation.failure) throw new AppError(simulation.failure);
    const current = await session.getSession();
    if (!current) throw new AppError('unauthenticated');
    const user = data.users.find((u) => u.id === current.userId);
    if (!user || user.status !== 'active') throw new AppError('forbidden');
    return user;
  }

  function rowsFor(userId: string): MembershipRow[] {
    return memberships
      .filter((m) => m.user_id === userId)
      .flatMap((m) => {
        const workspace = workspaces.find((w) => w.id === m.workspace_id);
        return workspace ? [{ role: m.role, status: m.status, workspace }] : [];
      });
  }

  function validate(rows: unknown): WorkspaceMembership[] {
    const parsed = membershipListSchema.safeParse(rows);
    if (!parsed.success) throw new AppError('validation');
    return parsed.data;
  }

  return {
    setSimulation(next) {
      simulation = next;
    },

    async listWorkspaces() {
      const user = await begin();
      return validate(rowsFor(user.id));
    },

    async createWorkspace(input) {
      const user = await begin();
      if (!user.canCreateWorkspace) throw new AppError('forbidden');
      const parsed = createWorkspaceInputSchema.safeParse(input);
      if (!parsed.success) throw new AppError('validation');

      const row: FixtureWorkspaceRow = {
        id: `ficticio-novo-ambiente-${nextId++}`,
        name: parsed.data.name,
        type: parsed.data.type,
        base_currency: parsed.data.baseCurrency,
        timezone: parsed.data.timezone,
        status: 'active',
      };
      workspaces.push(row);
      memberships.push({ user_id: user.id, workspace_id: row.id, role: 'owner', status: 'active' });

      const [created] = validate([{ role: 'owner', status: 'active', workspace: row }]);
      if (!created) throw new AppError('unexpected');
      return created;
    },
  };
}
