import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { useColorScheme } from '@/hooks/use-color-scheme';

SplashScreen.preventAutoHideAsync();

/**
 * Layout raiz: uma pilha de telas (Stack) sem cabeçalho nativo. Cada grupo de rotas decide
 * a própria navegação: `(tabs)` tem a barra de abas do template; `(acesso)` e `(ambientes)` são
 * tela cheia, sem barra (spec seção 10.1, `nav={false}`); `w/[workspaceId]` é o app de um
 * ambiente, com cabeçalho e menu.
 */
export default function RootLayout() {
  // O hook do projeto (não o do react-native) começa em 'light' na web, igual ao HTML do servidor,
  // e só depois lê a preferência do navegador. Sem isso, quem usa tema escuro tem erro de hidratação.
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }} />
    </ThemeProvider>
  );
}
