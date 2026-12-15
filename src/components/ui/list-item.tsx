import { Pressable, StyleSheet, Text, View } from 'react-native';

import { minTouchTarget, spacing, tabularNumbers, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { StatusBadge, type StatusBadgeProps } from './status-badge';
import { useFocusRing } from './use-focus-ring';

export type ListItemProps = {
  title: string;
  /** Linha secundária ("Vence 15/12", "Orçamento 1.200"). */
  detail?: string;
  /** Valor à direita, já formatado. Usa números tabulares para alinhar em coluna. */
  value?: string;
  status?: StatusBadgeProps;
  /** Com onPress a linha vira um botão (toque, Enter e leitor de tela) e ganha o indicador ›. */
  onPress?: () => void;
};

/** Linha de lista da spec (componente `Line`): nome à esquerda, valor à direita. */
export function ListItem({ title, detail, value, status, onPress }: ListItemProps) {
  const colors = useThemeColors();
  const { focusStyle, focusHandlers } = useFocusRing();

  const content = (
    <>
      <View style={styles.texts}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {detail ? <Text style={[styles.detail, { color: colors.textSecondary }]}>{detail}</Text> : null}
        {status ? <StatusBadge {...status} /> : null}
      </View>
      {value ? <Text style={[styles.value, { color: colors.text }]}>{value}</Text> : null}
      {onPress ? (
        <Text aria-hidden style={[styles.value, { color: colors.textSecondary }]}>
          ›
        </Text>
      ) : null}
    </>
  );

  // O que o leitor de tela anuncia para a linha inteira, na ordem em que aparece.
  const spoken = [title, detail, status?.label, value].filter(Boolean).join(', ');
  const rowStyle = [styles.row, { borderBottomColor: colors.border }];

  if (!onPress) {
    return (
      <View style={rowStyle}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      role="button"
      aria-label={spoken}
      onPress={onPress}
      {...focusHandlers}
      style={({ pressed }) => [
        rowStyle,
        pressed && { backgroundColor: colors.surfaceSelected },
        focusStyle,
      ]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  texts: { flex: 1, gap: 2 },
  title: textStyles.body,
  detail: textStyles.caption,
  value: { ...textStyles.bodyStrong, ...tabularNumbers, textAlign: 'right' },
});
