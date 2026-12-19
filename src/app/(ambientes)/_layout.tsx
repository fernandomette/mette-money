import { Stack } from 'expo-router';

/**
 * Grupo `(ambientes)`: telas de quem já entrou, mas ainda não está dentro de um ambiente
 * (/workspaces, /workspaces/new, /inactive). Tela cheia, sem barra de abas (spec seção 10.1).
 * Na Etapa 02 este grupo ganha a proteção "precisa de sessão, não precisa de ambiente".
 */
export default function AmbientesLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
