import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing, tabularNumbers, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

export type PanelProps = {
  /** Título curto do painel ("Saldo disponível"). */
  title?: string;
  /** Valor em destaque, já formatado ("R$ 8.450,00"). Usa números tabulares. */
  value?: string;
  /** Linha de apoio ("4 contas · investimentos ocultos"). */
  detail?: string;
  children?: ReactNode;
  testID?: string;
};

/** Painel/cartão da spec (seção 10): agrupa um resumo ou uma lista de linhas. */
export function Panel({ title, value, detail, children, testID }: PanelProps) {
  const colors = useThemeColors();

  return (
    <View
      role={title ? 'group' : undefined}
      aria-label={title}
      testID={testID}
      style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {title ? <Text style={[styles.title, { color: colors.textSecondary }]}>{title}</Text> : null}
      {value !== undefined ? (
        <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      ) : null}
      {detail ? <Text style={[styles.detail, { color: colors.textSecondary }]}>{detail}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  title: textStyles.small,
  value: { ...textStyles.title2, ...tabularNumbers },
  detail: textStyles.small,
});
