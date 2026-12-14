/**
 * Adaptador TEMPORÁRIO do template do Expo para os design tokens de `@/theme`.
 * Mantém os nomes que as telas do template usam (Colors, Spacing, Fonts...) sem cores próprias.
 * Será removido junto com o template (card "Criar fixtures fictícias e remover o template", #19).
 * Código novo deve importar de `@/theme`, não daqui.
 */

import '@/global.css';

import { Platform } from 'react-native';

import { maxContentWidth, themes } from '@/theme';

const templateColors = {
  text: themes.light.text,
  background: themes.light.background,
  backgroundElement: themes.light.surfaceMuted,
  backgroundSelected: themes.light.surfaceSelected,
  textSecondary: themes.light.textSecondary,
};

// Tema escuro ainda não existe (spec: "tema escuro futuro"); as duas chaves usam o claro.
export const Colors = {
  light: templateColors,
  dark: templateColors,
} as const;

export type ThemeColor = keyof typeof templateColors;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

// Escala própria do template (inclui 2, 32 e 64px, fora da escala da spec); some com o template.
export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = maxContentWidth;
