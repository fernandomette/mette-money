/**
 * Espaçamento, raios, alvos de toque e larguras de tela (spec seção 10).
 */

/** Escala de espaçamento em px: use sempre um destes valores em margens, paddings e gaps. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

/** Raios de borda: campos e botões (sm), cartões (md), painéis e folhas (lg). */
export const radius = {
  sm: 8,
  md: 12,
  lg: 24,
} as const;

/** Tamanho mínimo de qualquer área clicável/tocável (acessibilidade). */
export const minTouchTarget = 44;

/** Largura máxima do conteúdo em telas grandes, para linhas não ficarem longas demais. */
export const maxContentWidth = 800;

/**
 * Larguras a partir das quais cada layout vale (proposta da spec):
 * celular 320–767, tablet 768–1023, desktop 1024 ou mais.
 */
export const breakpoints = {
  mobile: 320,
  tablet: 768,
  desktop: 1024,
} as const;

export type Breakpoint = keyof typeof breakpoints;

/** Diz qual layout usar para uma largura de tela (em px). Abaixo de 320 também é celular. */
export function getBreakpoint(width: number): Breakpoint {
  if (width >= breakpoints.desktop) return 'desktop';
  if (width >= breakpoints.tablet) return 'tablet';
  return 'mobile';
}
