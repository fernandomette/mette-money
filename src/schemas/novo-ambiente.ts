/**
 * Formulário "Novo ambiente" (spec seção 10.1): nome, tipo, moeda e fuso.
 * A tabela `workspaces` guarda `nome, tipo, base_currency, timezone` (spec seção 7).
 * O usuário sempre "digita" texto (o Select também entrega texto); o schema valida e devolve
 * os valores já com o tipo certo.
 */
import { z } from 'zod';

import { isCurrencyCode, type CurrencyCode } from '@/domain/money';

export const workspaceTypes = ['familiar', 'pessoal', 'compartilhado'] as const;
export type WorkspaceType = (typeof workspaceTypes)[number];

/** Lista curta de fusos (IANA). Datas de negócio usam o fuso do ambiente (spec seção 4). */
export const workspaceTimezones = [
  'America/Sao_Paulo',
  'America/Manaus',
  'America/Fortaleza',
  'America/Rio_Branco',
  'America/Noronha',
  'Europe/Lisbon',
  'America/New_York',
] as const;
export type WorkspaceTimezone = (typeof workspaceTimezones)[number];

export const workspaceNameLimits = { min: 2, max: 60 } as const;

export const novoAmbienteSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(workspaceNameLimits.min, `Informe um nome com pelo menos ${workspaceNameLimits.min} caracteres.`)
    .max(workspaceNameLimits.max, `Use no máximo ${workspaceNameLimits.max} caracteres.`),
  tipo: z.string().pipe(z.enum(workspaceTypes, { error: 'Escolha o tipo do ambiente.' })),
  moeda: z
    .string()
    .refine(isCurrencyCode, 'Escolha a moeda do ambiente.')
    .transform((value) => value as CurrencyCode),
  fuso: z.string().pipe(z.enum(workspaceTimezones, { error: 'Escolha o fuso horário.' })),
});

export type NovoAmbiente = z.output<typeof novoAmbienteSchema>;

/** Valores iniciais: moeda e fuso já sugeridos (BRL · America/Sao_Paulo, como no protótipo). */
export const novoAmbienteInicial: z.input<typeof novoAmbienteSchema> = {
  nome: '',
  tipo: '',
  moeda: 'BRL',
  fuso: 'America/Sao_Paulo',
};
