/**
 * DADOS FICTÍCIOS — ambiente aberto em `/w/:id/...` na Etapa 01. Nenhum dado real.
 * O id e o nome são os mesmos do vínculo em `workspaces.ts` (conferido em `fixtures.test.ts`).
 * Só este ambiente tem contas, cartões e planejamento fictícios; os adaptadores trocam esta fonte.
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

export const activeWorkspace: FixtureWorkspace = {
  id: 'ficticio-familia',
  name: 'Financeiro familiar',
  currency: 'BRL',
  period: { year: 2026, month: 12 },
};

/** Ambiente com dados fictícios para o id da URL; `undefined` para qualquer outro id. */
export function findWorkspace(id: string | undefined): FixtureWorkspace | undefined {
  return id === activeWorkspace.id ? activeWorkspace : undefined;
}
