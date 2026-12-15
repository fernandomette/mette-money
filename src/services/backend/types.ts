/**
 * Contrato do adaptador de backend (card #18).
 *
 * Etapa 01 tem só o que as telas de ambiente (card #15) precisam; cada etapa acrescenta métodos.
 * Regras de todas as implementações (testadas em `backend.contract.ts`):
 * - a identidade vem da sessão, nunca de um parâmetro (spec seção 8);
 * - toda resposta passa pelo Zod (`@/schemas`); formato inesperado vira `AppError('validation')`;
 * - qualquer falha sai como `AppError`, sem detalhe interno.
 */
import type { WorkspaceMembership } from '@/domain/workspace';
import type { CreateWorkspaceInput } from '@/schemas/workspace';

export interface BackendAdapter {
  /** Vínculos do usuário logado (ativos e inativos), com os dados de cada ambiente. */
  listWorkspaces(): Promise<WorkspaceMembership[]>;
  /** Cria um ambiente (exige autorização de criação, spec seção 3) e devolve o vínculo de proprietário. */
  createWorkspace(input: CreateWorkspaceInput): Promise<WorkspaceMembership>;
}
