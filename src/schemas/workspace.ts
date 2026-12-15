/**
 * Validação (Zod) dos dados de ambientes (card #18).
 *
 * Regra do AGENTS.md: toda resposta da API passa por aqui antes de chegar à tela. O formato
 * "cru" segue os nomes do banco (snake_case, spec seção 7) e é convertido para os tipos do
 * domínio (`@/domain/workspace`). As fixtures usam o mesmo caminho, para o teste exercitar a
 * validação de verdade.
 */
import { z } from 'zod';

import { isCurrencyCode, type CurrencyCode } from '@/domain/money';
import type { WorkspaceMembership } from '@/domain/workspace';

export function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const currencyCode = z.custom<CurrencyCode>((value) => isCurrencyCode(value), {
  message: 'Moeda não aceita.',
});
const timezone = z.string().refine(isTimeZone, { message: 'Fuso horário inválido.' });
const accessStatus = z.enum(['active', 'inactive']);
const workspaceType = z.enum(['familiar', 'pessoal']);

export const workspaceRowSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: workspaceType,
  base_currency: currencyCode,
  timezone,
  status: accessStatus,
});

export const membershipRowSchema = z
  .object({
    role: z.enum(['owner', 'admin', 'member']),
    status: accessStatus,
    workspace: workspaceRowSchema,
  })
  .transform(
    (row): WorkspaceMembership => ({
      role: row.role,
      status: row.status,
      workspace: {
        id: row.workspace.id,
        name: row.workspace.name,
        type: row.workspace.type,
        baseCurrency: row.workspace.base_currency,
        timezone: row.workspace.timezone,
        status: row.workspace.status,
      },
    }),
  );

export const membershipListSchema = z.array(membershipRowSchema);

export type MembershipRow = z.input<typeof membershipRowSchema>;

/** Formulário "Novo ambiente" (spec seção 10.1: nome, tipo, moeda e fuso). */
export const createWorkspaceInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome do ambiente.')
    .max(80, 'Use no máximo 80 caracteres.'),
  type: workspaceType,
  baseCurrency: currencyCode,
  timezone,
});

export type CreateWorkspaceInput = z.input<typeof createWorkspaceInputSchema>;
