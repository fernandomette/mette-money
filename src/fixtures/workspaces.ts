/**
 * DADOS FICTÍCIOS — Etapa 01 (card #15). Nenhum nome, id ou vínculo aqui é real.
 * Servem só para navegar e testar as telas de ambientes sem backend.
 * Saem dos fluxos protegidos na Etapa 02, quando os vínculos vierem da API.
 *
 * O cenário é escolhido pela URL: `/workspaces?cenario=nenhum`. Sem `cenario` (ou com um
 * valor desconhecido), vale `varios`.
 */
import type { AccessStatus, WorkspaceMembership } from '@/domain/workspace';

export type WorkspaceScenario = {
  /** Status global do usuário fictício. */
  userStatus: AccessStatus;
  memberships: WorkspaceMembership[];
  /** Autorização de criação de ambiente (`workspace_creation_grants`). */
  canCreate: boolean;
};

export const workspaceScenarioNames = [
  'varios',
  'um',
  'nenhum',
  'nenhum-autorizado',
  'bloqueado',
  'usuario-inativo',
] as const;

export type WorkspaceScenarioName = (typeof workspaceScenarioNames)[number];

export const defaultWorkspaceScenario: WorkspaceScenarioName = 'varios';

const familia: WorkspaceMembership = {
  workspaceId: 'ficticio-familia',
  workspaceName: 'Financeiro familiar',
  role: 'proprietario',
  status: 'ativo',
  workspaceStatus: 'ativo',
};

const praia: WorkspaceMembership = {
  workspaceId: 'ficticio-casa-praia',
  workspaceName: 'Casa de praia',
  role: 'admin',
  status: 'ativo',
  workspaceStatus: 'ativo',
};

const outro: WorkspaceMembership = {
  workspaceId: 'ficticio-outro',
  workspaceName: 'Outro ambiente',
  role: 'membro',
  status: 'ativo',
  workspaceStatus: 'ativo',
};

/** Vínculo inativado: existe, mas não aparece na lista (só vínculos permitidos). */
const antigo: WorkspaceMembership = {
  workspaceId: 'ficticio-antigo',
  workspaceName: 'Ambiente antigo',
  role: 'membro',
  status: 'inativo',
  workspaceStatus: 'ativo',
};

/** Ambiente inativado pela administração: bloqueia todos os membros dele. */
const encerrado: WorkspaceMembership = {
  workspaceId: 'ficticio-encerrado',
  workspaceName: 'Ambiente encerrado',
  role: 'proprietario',
  status: 'ativo',
  workspaceStatus: 'inativo',
};

export const workspaceScenarios: Record<WorkspaceScenarioName, WorkspaceScenario> = {
  varios: { userStatus: 'ativo', memberships: [familia, praia, outro, antigo], canCreate: true },
  um: { userStatus: 'ativo', memberships: [familia], canCreate: false },
  nenhum: { userStatus: 'ativo', memberships: [], canCreate: false },
  'nenhum-autorizado': { userStatus: 'ativo', memberships: [], canCreate: true },
  bloqueado: { userStatus: 'ativo', memberships: [encerrado], canCreate: false },
  'usuario-inativo': { userStatus: 'inativo', memberships: [familia, praia], canCreate: false },
};

export function isWorkspaceScenarioName(value: unknown): value is WorkspaceScenarioName {
  return typeof value === 'string' && (workspaceScenarioNames as readonly string[]).includes(value);
}

/** Nome do cenário a partir do parâmetro da URL (que pode vir ausente, repetido ou inválido). */
export function resolveWorkspaceScenarioName(param: string | string[] | undefined): WorkspaceScenarioName {
  const value = Array.isArray(param) ? param[0] : param;
  return isWorkspaceScenarioName(value) ? value : defaultWorkspaceScenario;
}
