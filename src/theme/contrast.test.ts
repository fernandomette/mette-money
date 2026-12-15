import { describe, expect, it } from 'vitest';

import { palette, themes, type ThemeColors } from './colors';
import { contrastRatio, hexToRgb, WCAG_AA } from './contrast';

describe('contrastRatio (fórmula WCAG)', () => {
  it('dá 21 para preto e branco e 1 para cores iguais', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#14634D', '#14634D')).toBeCloseTo(1, 5);
  });

  it('não depende da ordem das cores', () => {
    expect(contrastRatio('#142D27', '#F5F8F6')).toBeCloseTo(contrastRatio('#F5F8F6', '#142D27'), 10);
  });

  it('recusa cor fora do formato #RRGGBB', () => {
    expect(() => hexToRgb('#FFF')).toThrow('#RRGGBB');
    expect(() => hexToRgb('verde')).toThrow();
  });
});

// Pares [cor do texto/elemento, cor do fundo] que o app usa, com o mínimo exigido de cada um.
type Pair = [foreground: keyof ThemeColors, background: keyof ThemeColors];

const textPairs: Pair[] = [
  ['text', 'background'],
  ['text', 'surface'],
  ['text', 'surfaceMuted'],
  ['text', 'surfaceSelected'],
  ['textSecondary', 'background'],
  ['textSecondary', 'surface'],
  ['textSecondary', 'surfaceMuted'],
  ['textSecondary', 'surfaceSelected'],
  ['action', 'background'], // links
  ['action', 'surface'],
  ['onAction', 'action'], // texto do botão principal
  ['onBrand', 'brand'],
  ['accent', 'brand'], // destaque só sobre a superfície de marca
  ['error', 'background'],
  ['error', 'surface'],
  ['warning', 'background'],
  ['warning', 'surface'],
  ['success', 'background'],
  ['success', 'surface'],
];

const uiPairs: Pair[] = [
  ['borderStrong', 'background'], // borda de campo
  ['borderStrong', 'surface'],
  ['borderStrong', 'surfaceMuted'], // campo dentro de lista ou cartão com fundo suave
  ['borderStrong', 'surfaceSelected'],
  ['focus', 'background'], // contorno de foco do teclado
  ['focus', 'surface'],
  ['focus', 'surfaceMuted'],
  ['focus', 'surfaceSelected'],
  ['action', 'background'], // botão principal contra o fundo
];

describe.each(Object.entries(themes))('tema %s: contraste WCAG AA', (_name, colors) => {
  it.each(textPairs)('texto %s sobre %s >= 4,5', (foreground, background) => {
    expect(contrastRatio(colors[foreground], colors[background])).toBeGreaterThanOrEqual(WCAG_AA.text);
  });

  it.each(uiPairs)('componente %s sobre %s >= 3', (foreground, background) => {
    expect(contrastRatio(colors[foreground], colors[background])).toBeGreaterThanOrEqual(
      WCAG_AA.largeTextOrUi,
    );
  });

  it('destaque (accent) é reprovado sobre fundos claros: por isso só vai sobre `brand`', () => {
    expect(contrastRatio(colors.accent, colors.background)).toBeLessThan(WCAG_AA.largeTextOrUi);
    expect(contrastRatio(colors.accent, colors.surface)).toBeLessThan(WCAG_AA.largeTextOrUi);
  });
});

describe('paleta da spec (seção 10)', () => {
  it('mantém os valores aprovados', () => {
    expect(palette).toMatchObject({
      greenDark: '#142D27',
      greenAction: '#14634D',
      greenAccent: '#34D399',
      backgroundLight: '#F5F8F6',
      red: '#B42318',
      amber: '#946200',
    });
    expect(themes.light.text).toBe('#142D27');
    expect(themes.light.background).toBe('#F5F8F6');
  });
});
