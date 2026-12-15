import { useState } from 'react';
import type { ViewStyle } from 'react-native';

import { useThemeColors } from '@/theme/use-theme-colors';

/**
 * Foco visível para quem navega pelo teclado (WCAG 2.4.7): enquanto o controle está focado,
 * desenha um contorno de 2px na cor `focus` (contraste >= 3 com os fundos do app).
 */
export function useFocusRing() {
  const colors = useThemeColors();
  const [focused, setFocused] = useState(false);

  const focusStyle: ViewStyle | undefined = focused
    ? { outlineColor: colors.focus, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 }
    : undefined;

  return {
    focused,
    focusStyle,
    focusHandlers: { onFocus: () => setFocused(true), onBlur: () => setFocused(false) },
  };
}
