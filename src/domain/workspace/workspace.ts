/**
 * Ambientes (workspaces) e vínculos do usuário (card #18; spec seções 3 e 7).
 *
 * Regra pura: sem React, sem Supabase. Os tipos descrevem o que a tela recebe depois que a
 * resposta da API (ou das fixtures) passou pelo Zod em `src/schemas/workspace.ts`.
 */
import type { CurrencyCode } from '../money';

export type WorkspaceType = 'familiar' | 'pessoal';
export type WorkspaceRole = 'owner' | 'admin' | 'member';
export type AccessStatus = 'active' | 'inactive';

export type Workspace = {
  readonly id: string;
  readonly name: string;
  readonly type: WorkspaceType;
  readonly baseCurrency: CurrencyCode;
  /** Fuso IANA, ex.: "America/Sao_Paulo". Define em que mês cai cada lançamento. */
  readonly timezone: string;
  readonly status: AccessStatus;
};

/** Vínculo do usuário logado com um ambiente (tabela `workspace_members`). */
export type WorkspaceMembership = {
  readonly workspace: Workspace;
  readonly role: WorkspaceRole;
  readonly status: AccessStatus;
};

/** O vínculo dá acesso hoje? Vínculo e ambiente precisam estar ativos (spec seção 3). */
export function isUsable(membership: WorkspaceMembership): boolean {
  return membership.status === 'active' && membership.workspace.status === 'active';
}

/**
 * O que fazer logo após o login (spec seção 3, fluxo 2):
 * - nenhum vínculo ativo: tela de convite/aguardo;
 * - exatamente um: entrada direta nesse ambiente (proposta da spec);
 * - vários: sempre escolher.
 */
export type WorkspaceEntry =
  | { readonly kind: 'none' }
  | { readonly kind: 'single'; readonly workspaceId: string }
  | { readonly kind: 'choose'; readonly workspaceIds: readonly string[] };

export function decideWorkspaceEntry(memberships: readonly WorkspaceMembership[]): WorkspaceEntry {
  const usable = memberships.filter(isUsable);
  const [first] = usable;
  if (first === undefined) return { kind: 'none' };
  if (usable.length === 1) return { kind: 'single', workspaceId: first.workspace.id };
  return { kind: 'choose', workspaceIds: usable.map((m) => m.workspace.id) };
}

/**
 * O usuário pode abrir este ambiente? Usado antes de exibir qualquer dado de um id vindo da URL.
 * A decisão definitiva é sempre do servidor (RLS); isto só evita mostrar a tela errada.
 */
export function canOpenWorkspace(
  memberships: readonly WorkspaceMembership[],
  workspaceId: string,
): boolean {
  return memberships.some((m) => m.workspace.id === workspaceId && isUsable(m));
}

/** Papéis que administram o ambiente (convidar, restaurar). Tabela de permissões da spec. */
export function isWorkspaceAdmin(membership: WorkspaceMembership): boolean {
  return membership.role === 'owner' || membership.role === 'admin';
}
