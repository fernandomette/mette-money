/**
 * DADOS FICTÍCIOS da Etapa 01 (interface base). Importe daqui: `import { accounts } from '@/fixtures'`.
 *
 * Regras:
 * - nada aqui é dado real (bancos "A/B/C", "X/Y", titulares "A");
 * - ids começam com `ficticio-`;
 * - dinheiro sempre em centavos (`Money`, bigint), nunca número com vírgula;
 * - só telas e adaptadores fictícios leem daqui; as regras puras (`src/domain`) não.
 * O card #19 consolida estas fixtures e o card #18 as liga aos adaptadores.
 */
export { accounts, type FixtureAccount } from './accounts';
export { billingGroups, invoiceTotal, type FixtureBillingGroup, type FixtureCard } from './cards';
export {
  categories,
  expenseGroups,
  previousPending,
  revenues,
  type FixtureBudget,
  type FixtureExpense,
  type FixtureExpenseGroup,
  type FixtureStatus,
} from './monthly';
export { ACTIVE_WORKSPACE_ID, findWorkspace, workspaces, type FixtureWorkspace } from './workspaces';
