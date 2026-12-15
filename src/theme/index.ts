/**
 * Design tokens do Mette Money: importe daqui (`import { theme } from '@/theme'`).
 * Regra: nenhuma cor, tamanho de fonte ou espaçamento "solto" nas telas; tudo vem destes tokens.
 */
import { themes } from './colors';
import { breakpoints, maxContentWidth, minTouchTarget, radius, spacing } from './layout';
import { fontFamily, fontSize, fontWeight, tabularNumbers, textStyles } from './typography';

export { palette, themes, type ColorSchemeName, type ThemeColors } from './colors';
export { contrastRatio, relativeLuminance, WCAG_AA } from './contrast';
export {
  breakpoints,
  getBreakpoint,
  maxContentWidth,
  minTouchTarget,
  radius,
  spacing,
  type Breakpoint,
} from './layout';
export { fontFamily, fontSize, fontWeight, tabularNumbers, textStyles } from './typography';

/** Tema atual completo. Enquanto não houver tema escuro, é sempre o claro. */
export const theme = {
  colors: themes.light,
  spacing,
  radius,
  breakpoints,
  minTouchTarget,
  maxContentWidth,
  fontFamily,
  fontSize,
  fontWeight,
  textStyles,
  tabularNumbers,
} as const;

export type Theme = typeof theme;
