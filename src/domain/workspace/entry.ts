/**
 * Regra de entrada após o login (spec seção 3, fluxo 2): depois de autenticar e verificar o
 * dispositivo, o app olha os vínculos do usuário e decide para onde ir.
 *
 * Regra pura: não lê rede, sessão nem fixtures. Na Etapa 02 recebe os vínculos vindos da API.
 */

export type WorkspaceRole = 'proprietario' | 'admin' | 'membro';

export type AccessStatus = 'ativo' | 'inativo';

/** Vínculo do usuário com um ambiente (tabela `workspace_members` + dados do ambiente). */
export type WorkspaceMembership = {
  workspaceId: string;
  workspaceName: string;
  role: WorkspaceRole;
  /** Status do vínculo: inativar o vínculo bloqueia só aquele ambiente. */
  status: AccessStatus;
  /** Status do ambiente: inativar o ambiente bloqueia todos os membros dele. */
  workspaceStatus: AccessStatus;
};

/** Por que o acesso está bloqueado. Cada motivo tem um texto próprio na tela de acesso inativo. */
export type InactiveReason = 'usuario' | 'vinculo' | 'ambiente';

export type WorkspaceEntry =
  /** Usuário inativo: bloqueia todos os ambientes, mesmo com vínculos ativos. */
  | { kind: 'bloqueado'; reason: InactiveReason }
  /** Nenhum vínculo: tela de convite/aguardo (ou criação, se autorizado). */
  | { kind: 'aguardar-convite' }
  /** Um único vínculo ativo: entrada direta (proposta da spec). */
  | { kind: 'entrar-direto'; workspace: WorkspaceMembership }
  /** Dois ou mais vínculos ativos: sempre escolher. */
  | { kind: 'escolher'; workspaces: WorkspaceMembership[] };

/** Vínculo que dá acesso: o próprio vínculo e o ambiente precisam estar ativos. */
export function isActiveMembership(membership: WorkspaceMembership): boolean {
  return membership.status === 'ativo' && membership.workspaceStatus === 'ativo';
}

/**
 * Decide a entrada. Só vínculos ativos contam (a lista mostra "somente vínculos permitidos",
 * spec seção 11). Se todos os vínculos existentes estiverem bloqueados, o usuário vê a tela de
 * acesso inativo, não a de "aguardando convite", para saber que precisa falar com a administração.
 */
export function decideWorkspaceEntry(input: {
  userStatus: AccessStatus;
  memberships: readonly WorkspaceMembership[];
}): WorkspaceEntry {
  if (input.userStatus === 'inativo') return { kind: 'bloqueado', reason: 'usuario' };

  const active = input.memberships.filter(isActiveMembership);
  const [first] = active;

  if (first === undefined) {
    const [blocked] = input.memberships;
    if (blocked === undefined) return { kind: 'aguardar-convite' };
    return { kind: 'bloqueado', reason: blocked.workspaceStatus === 'inativo' ? 'ambiente' : 'vinculo' };
  }
  if (active.length === 1) return { kind: 'entrar-direto', workspace: first };
  return { kind: 'escolher', workspaces: active };
}

const inactiveReasons: readonly InactiveReason[] = ['usuario', 'vinculo', 'ambiente'];

export function isInactiveReason(value: unknown): value is InactiveReason {
  return typeof value === 'string' && (inactiveReasons as readonly string[]).includes(value);
}
