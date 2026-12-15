/**
 * DADOS FICTÍCIOS — ambientes de exemplo da Etapa 01 (interface base, sem backend).
 * Nenhum dado real. Os ids começam com `ficticio-` para ficar claro de onde vieram.
 * O card #15 (/workspaces) lista estes ambientes; os adaptadores do card #18 trocam esta fonte.
 */
import type { CurrencyCode } from '@/domain/money';
import type { Period } from '@/domain/period/period';

export type FixtureWorkspace = {
  id: string;
  name: string;
  currency: CurrencyCode;
  /** Período de competência mostrado no cabeçalho. Fixo nesta etapa (sem seletor de mês). */
  period: Period;
};

export const ACTIVE_WORKSPACE_ID = 'ficticio-familiar';

export const workspaces: readonly FixtureWorkspace[] = [
  {
    id: ACTIVE_WORKSPACE_ID,
    name: 'Financeiro familiar',
    currency: 'BRL',
    period: { year: 2026, month: 12 },
  },
];

export function findWorkspace(id: string | undefined): FixtureWorkspace | undefined {
  return workspaces.find((workspace) => workspace.id === id);
}
