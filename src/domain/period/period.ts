/**
 * Período de competência (mês/ano) das telas. Regra pura: sem React, sem datas do relógio.
 * O mês vai de 1 (janeiro) a 12 (dezembro), como as pessoas escrevem, não de 0 a 11 como o `Date`.
 */
export type Period = { year: number; month: number };

const monthNames = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

/** Nome do mês em português ("Dezembro"). Lança erro para mês fora de 1–12. */
export function monthName(month: number): string {
  const name = monthNames[month - 1];
  if (!Number.isInteger(month) || name === undefined) {
    throw new RangeError(`Mês inválido: ${month}. Use 1 a 12.`);
  }
  return name;
}

/** "Dezembro 2026": o texto do período no cabeçalho. */
export function formatPeriod(period: Period): string {
  return `${monthName(period.month)} ${period.year}`;
}
