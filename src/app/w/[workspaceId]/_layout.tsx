import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { AppShell } from '@/components/shell/app-shell';
import { ScreenState } from '@/components/ui';
import { findWorkspace } from '@/fixtures';
import { spacing } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

/**
 * Layout das rotas de um ambiente (`/w/:id/...`, spec seção 11).
 * Nesta etapa o ambiente vem das fixtures fictícias; os adaptadores do card #18 trocam a fonte.
 * Id desconhecido: mostra "Sem acesso" e NENHUM dado financeiro (nem o menu do ambiente).
 */
export default function WorkspaceLayout() {
  const { workspaceId } = useLocalSearchParams<{ workspaceId: string }>();
  const workspace = findWorkspace(workspaceId);

  if (!workspace) return <WorkspaceNotFound />;
  return <AppShell workspace={workspace} />;
}

function WorkspaceNotFound() {
  const colors = useThemeColors();
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <ScreenState
        kind="forbidden"
        title="Ambiente não encontrado"
        message="Este endereço não corresponde a um ambiente que você possa ver. Nenhum dado foi exibido."
        testID="ambiente-nao-encontrado"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
});
