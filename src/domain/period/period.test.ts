import { describe, expect, it } from 'vitest';

import { formatPeriod, monthName } from './period';

describe('período', () => {
  it('escreve o mês e o ano como no cabeçalho', () => {
    expect(formatPeriod({ year: 2026, month: 12 })).toBe('Dezembro 2026');
    expect(formatPeriod({ year: 2027, month: 1 })).toBe('Janeiro 2027');
    expect(monthName(3)).toBe('Março');
  });

  it('recusa mês fora de 1 a 12', () => {
    expect(() => monthName(0)).toThrow(RangeError);
    expect(() => monthName(13)).toThrow(RangeError);
    expect(() => monthName(1.5)).toThrow(RangeError);
  });
});
