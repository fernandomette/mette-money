import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { minTouchTarget, radius, spacing, textStyles, type ThemeColors } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { useFocusRing } from './use-focus-ring';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

export type ButtonProps = {
  /** Texto do botão. É também o que o leitor de tela anuncia. */
  label: string;
  onPress: () => void;
  /** primary: ação principal da tela. secondary: ações de apoio. danger: ações destrutivas. */
  variant?: ButtonVariant;
  disabled?: boolean;
  /** Mostra "carregando", bloqueia novos toques e avisa o leitor de tela (aria-busy). */
  loading?: boolean;
  /** Explica o resultado quando o rótulo não basta (ex.: "Apaga a conta e todo o histórico"). */
  accessibilityHint?: string;
  testID?: string;
};

function variantColors(colors: ThemeColors, variant: ButtonVariant) {
  switch (variant) {
    case 'primary':
      return { background: colors.action, text: colors.onAction, border: colors.action };
    case 'danger':
      return { background: colors.error, text: colors.onAction, border: colors.error };
    case 'secondary':
      return { background: colors.surface, text: colors.action, border: colors.borderStrong };
  }
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const colors = useThemeColors();
  const { focusStyle, focusHandlers } = useFocusRing();
  const palette = variantColors(colors, variant);
  const inactive = disabled || loading;

  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={inactive}
      aria-busy={loading}
      accessibilityHint={accessibilityHint}
      disabled={inactive}
      onPress={onPress}
      testID={testID}
      {...focusHandlers}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: palette.background, borderColor: palette.border },
        pressed && styles.pressed,
        inactive && styles.inactive,
        focusStyle,
      ]}>
      <View style={styles.content}>
        {loading && <ActivityIndicator size="small" color={palette.text} />}
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTouchTarget,
    minWidth: minTouchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { ...textStyles.bodyStrong, textAlign: 'center' },
  pressed: { opacity: 0.85 },
  // Desabilitado continua legível; a diferença também é anunciada (aria-disabled), não só visual.
  inactive: { opacity: 0.55 },
});
