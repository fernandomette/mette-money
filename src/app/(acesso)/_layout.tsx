import { Stack } from 'expo-router';

/**
 * Grupo `(acesso)`: telas de quem ainda não entrou (/login, /recover, /invite, /verify).
 * Tela cheia, sem barra de abas (spec seção 10.1, `nav={false}`) e sem nenhum dado financeiro.
 * Na Etapa 02 este grupo ganha a regra "quem já tem sessão vai direto para o app".
 */
export default function AcessoLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
