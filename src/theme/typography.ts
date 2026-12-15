/**
 * Tipografia (spec seção 10): fonte do sistema, base 16px, títulos de 20 a 28px
 * e números tabulares (todos os dígitos com a mesma largura, para valores alinharem em coluna).
 */
// `import type` some na compilação: os tokens não carregam o React Native e rodam nos testes (Node).
import type { TextStyle } from 'react-native';

/** Fonte do sistema; o valor por plataforma está em `font-family.ts` / `font-family.web.ts`. */
export { fontFamily } from './font-family';

export const fontSize = {
  caption: 12,
  small: 14,
  base: 16,
  title3: 20,
  title2: 24,
  title1: 28,
} as const;

/** Peso como string, que é o formato aceito pelo React Native. */
export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const satisfies Record<string, TextStyle['fontWeight']>;

/** Estilos de texto prontos. Altura de linha ~1,4–1,5× para leitura confortável. */
export const textStyles = {
  caption: { fontSize: fontSize.caption, lineHeight: 16, fontWeight: fontWeight.regular },
  small: { fontSize: fontSize.small, lineHeight: 20, fontWeight: fontWeight.regular },
  body: { fontSize: fontSize.base, lineHeight: 24, fontWeight: fontWeight.regular },
  bodyStrong: { fontSize: fontSize.base, lineHeight: 24, fontWeight: fontWeight.semibold },
  title3: { fontSize: fontSize.title3, lineHeight: 28, fontWeight: fontWeight.semibold },
  title2: { fontSize: fontSize.title2, lineHeight: 32, fontWeight: fontWeight.semibold },
  title1: { fontSize: fontSize.title1, lineHeight: 36, fontWeight: fontWeight.bold },
} as const satisfies Record<string, TextStyle>;

/** Aplique junto a qualquer estilo que mostre valores em dinheiro ou quantidades. */
export const tabularNumbers = { fontVariant: ['tabular-nums'] } as const satisfies TextStyle;
