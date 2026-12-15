import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing, textStyles, type ThemeColors } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

export type StatusTone = 'success' | 'warning' | 'error' | 'neutral';

export type StatusBadgeProps = {
  tone: StatusTone;
  /** Texto do status ("Pago", "Pendente", "Atrasado"). Obrigatório: a cor nunca fala sozinha. */
  label: string;
};

/** Símbolo de cada tom: mais uma pista além da cor, para daltônicos e impressão em preto e branco. */
const icons: Record<StatusTone, string> = { success: '✓', warning: '!', error: '✕', neutral: '•' };

function toneColor(colors: ThemeColors, tone: StatusTone) {
  return { success: colors.success, warning: colors.warning, error: colors.error, neutral: colors.textSecondary }[
    tone
  ];
}

export function StatusBadge({ tone, label }: StatusBadgeProps) {
  const colors = useThemeColors();
  const color = toneColor(colors, tone);

  return (
    // O leitor de tela lê só o texto (o símbolo é decorativo e fica oculto para ele).
    <View
      style={[styles.badge, { borderColor: color, backgroundColor: colors.surface }]}>
      <Text aria-hidden style={[styles.text, { color }]}>
        {icons[tone]}
      </Text>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  text: { ...textStyles.caption, fontWeight: '600' },
});
