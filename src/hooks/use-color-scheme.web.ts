import { useSyncExternalStore } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

// Nada a observar: o valor só muda da renderização no servidor para a do navegador.
const subscribe = () => () => {};

/**
 * Na renderização estática (servidor) não existe preferência de cor: usa 'light'.
 * No navegador, devolve a preferência real. `useSyncExternalStore` faz essa troca
 * sem chamar setState dentro de useEffect (o que causaria uma renderização extra).
 */
export function useColorScheme() {
  const hasHydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const colorScheme = useRNColorScheme();

  if (hasHydrated) {
    return colorScheme;
  }

  return 'light';
}
