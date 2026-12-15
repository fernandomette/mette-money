/**
 * Período de competência (mês/ano) usado no cabeçalho, no mensal e nos filtros (card #18).
 *
 * Regra pura: sem React. Texto no formato "AAAA-MM" para URL e armazenamento; rótulo em
 * português ("dezembro de 2026") feito com tabela fixa, sem depender do `Intl` do aparelho.
 */

export type Period = {
  readonly year: number;
  /** 1 = janeiro ... 12 = dezembro. */
  readonly month: number;
};

const monthNames = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const;

function isValid(year: number, month: number): boolean {
  return Number.isInteger(year) && Number.isInteger(month) && year >= 1 && year <= 9999 && month >= 1 && month <= 12;
}

export function period(year: number, month: number): Period {
  if (!isValid(year, month)) throw new RangeError(`Período inválido: ${year}-${month}.`);
  return { year, month };
}

/** Lê "2026-12". Devolve `null` para texto fora do formato (ex.: vindo da URL). */
export function parsePeriod(text: string): Period | null {
  const match = /^(\d{4})-(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  return isValid(year, month) ? { year, month } : null;
}

/** "2026-12". */
export function formatPeriod({ year, month }: Period): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`;
}

/** "dezembro de 2026". */
export function formatPeriodLabel({ year, month }: Period): string {
  return `${monthNames[month - 1] ?? ''} de ${year}`;
}

export function addMonths({ year, month }: Period, delta: number): Period {
  const index = year * 12 + (month - 1) + delta;
  return period(Math.floor(index / 12), (index % 12) + 1);
}

export const nextPeriod = (p: Period): Period => addMonths(p, 1);
export const previousPeriod = (p: Period): Period => addMonths(p, -1);

export function comparePeriods(a: Period, b: Period): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}

/**
 * Mês em que uma data cai, no fuso do ambiente (ex.: 31/12 às 23h em São Paulo ainda é dezembro,
 * mesmo que em UTC já seja janeiro).
 */
export function periodOf(date: Date, timeZone: string): Period {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric' }).formatToParts(date);
  const year = Number(parts.find((p) => p.type === 'year')?.value);
  const month = Number(parts.find((p) => p.type === 'month')?.value);
  return period(year, month);
}
