/**
 * Contraste de cores pela fórmula da WCAG 2.1 (luminância relativa).
 * Usado nos testes para provar que o tema é legível; também serve a cores futuras.
 * https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
 */

/** Mínimos WCAG AA. */
export const WCAG_AA = {
  /** Texto normal. */
  text: 4.5,
  /** Texto grande (>= 24px, ou >= 18,66px em negrito) e componentes de interface (bordas, ícones, foco). */
  largeTextOrUi: 3,
} as const;

/** Converte '#RRGGBB' em [r, g, b] de 0 a 255. Aceita só o formato de 6 dígitos usado no tema. */
export function hexToRgb(hex: string): [number, number, number] {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!match) throw new Error(`Cor inválida: "${hex}". Use o formato #RRGGBB.`);
  return [parseInt(match[1]!, 16), parseInt(match[2]!, 16), parseInt(match[3]!, 16)];
}

/** Luminância relativa: 0 (preto) a 1 (branco). */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razão de contraste entre duas cores: de 1 (iguais) a 21 (preto e branco). A ordem não importa. */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
