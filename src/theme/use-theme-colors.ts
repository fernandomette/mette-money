import { themes, type ThemeColors } from './colors';

/**
 * Cores do tema atual para os componentes. Hoje devolve sempre o tema claro.
 * Quando o tema escuro entrar, só este hook muda (lendo o esquema do aparelho),
 * e todos os componentes que o usam acompanham sozinhos.
 */
export function useThemeColors(): ThemeColors {
  return themes.light;
}
