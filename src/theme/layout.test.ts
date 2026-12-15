import { describe, expect, it } from 'vitest';

import { breakpoints, getBreakpoint, minTouchTarget, radius, spacing } from './layout';
import { fontSize } from './typography';

describe('getBreakpoint (larguras da spec)', () => {
  it.each([
    [280, 'mobile'], // menor que o mínimo também é celular
    [320, 'mobile'],
    [767, 'mobile'],
    [768, 'tablet'],
    [1023, 'tablet'],
    [1024, 'desktop'],
    [1920, 'desktop'],
  ] as const)('%ipx -> %s', (width, expected) => {
    expect(getBreakpoint(width)).toBe(expected);
  });

  it('usa os limites 320 / 768 / 1024', () => {
    expect(breakpoints).toEqual({ mobile: 320, tablet: 768, desktop: 1024 });
  });
});

describe('escalas da spec', () => {
  it('espaçamento 4/8/12/16/24 e raios 8/12/24', () => {
    expect(Object.values(spacing)).toEqual([4, 8, 12, 16, 24]);
    expect(Object.values(radius)).toEqual([8, 12, 24]);
  });

  it('fonte base 16 e títulos de 20 a 28', () => {
    expect(fontSize.base).toBe(16);
    expect([fontSize.title3, fontSize.title2, fontSize.title1]).toEqual([20, 24, 28]);
  });

  it('alvo de toque mínimo de 44px', () => {
    expect(minTouchTarget).toBeGreaterThanOrEqual(44);
  });
});
