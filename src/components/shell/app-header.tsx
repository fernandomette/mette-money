import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatPeriod } from '@/domain/period/period';
import { radius, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { useShell } from './shell-context';

/**
 * Cabeçalho do app (spec seção 10): ambiente ativo e período, sobre a faixa verde escura da marca.
 * O selo "Dados fictícios" deixa claro que nada aqui é real nesta etapa.
 * O título de cada tela (h1) fica na própria tela, não aqui.
 */
export function AppHeader({ showBrand }: { showBrand: boolean }) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { workspace } = useShell();

  return (
    <View
      role="banner"
      testID="cabecalho"
      style={[styles.header, { backgroundColor: colors.brand, paddingTop: insets.top + spacing.md }]}>
      <View style={styles.texts}>
        {showBrand ? <Text style={[styles.brand, { color: colors.accent }]}>Mette Money</Text> : null}
        <Text style={[styles.workspace, { color: colors.onBrand }]} numberOfLines={1}>
          {workspace.name}
        </Text>
        <Text style={[styles.period, { color: colors.onBrand }]}>Período: {formatPeriod(workspace.period)}</Text>
      </View>
      <Text style={[styles.badge, { color: colors.onBrand, borderColor: colors.onBrand }]}>Dados fictícios</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  texts: { flex: 1, minWidth: 0 },
  brand: { ...textStyles.caption, fontWeight: '700' },
  workspace: textStyles.bodyStrong,
  period: textStyles.small,
  badge: {
    ...textStyles.caption,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
});
