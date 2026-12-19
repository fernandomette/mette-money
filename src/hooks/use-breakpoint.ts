import { useWindowDimensions } from 'react-native';

import { getBreakpoint, type Breakpoint } from '@/theme';

/**
 * Layout atual pela largura da janela: 'mobile' (< 768), 'tablet' (768–1023) ou 'desktop' (>= 1024).
 * Recalcula sozinho quando a janela muda de tamanho ou o celular gira.
 */
export function useBreakpoint(): Breakpoint {
  const { width } = useWindowDimensions();
  return getBreakpoint(width);
}
