import { describe, expect, it } from 'vitest';

import {
  comparePeriods,
  formatPeriod,
  formatPeriodLabel,
  nextPeriod,
  parsePeriod,
  period,
  periodOf,
  previousPeriod,
} from './index';

describe('período', () => {
  it('lê e escreve "AAAA-MM"', () => {
    expect(parsePeriod('2026-12')).toEqual({ year: 2026, month: 12 });
    expect(formatPeriod(period(2026, 3))).toBe('2026-03');
  });

  it('recusa texto fora do formato', () => {
    for (const text of ['2026-13', '2026-00', '2026-1', 'dezembro', '', '2026-12-01']) {
      expect(parsePeriod(text)).toBeNull();
    }
    expect(() => period(2026, 13)).toThrow(RangeError);
  });

  it('avança e volta virando o ano', () => {
    expect(nextPeriod(period(2026, 12))).toEqual({ year: 2027, month: 1 });
    expect(previousPeriod(period(2027, 1))).toEqual({ year: 2026, month: 12 });
  });

  it('compara períodos', () => {
    expect(comparePeriods(period(2026, 12), period(2027, 1))).toBeLessThan(0);
    expect(comparePeriods(period(2026, 5), period(2026, 5))).toBe(0);
  });

  it('rótulo em português', () => {
    expect(formatPeriodLabel(period(2026, 3))).toBe('março de 2026');
  });

  it('usa o fuso do ambiente para decidir o mês', () => {
    // 01/01/2027 01:00 UTC = 31/12/2026 22:00 em São Paulo.
    const date = new Date(Date.UTC(2027, 0, 1, 1, 0));
    expect(periodOf(date, 'America/Sao_Paulo')).toEqual({ year: 2026, month: 12 });
    expect(periodOf(date, 'UTC')).toEqual({ year: 2027, month: 1 });
  });
});
