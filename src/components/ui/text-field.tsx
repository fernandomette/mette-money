import { useId } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { fontFamily, minTouchTarget, radius, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { useFocusRing } from './use-focus-ring';

export type TextFieldProps = Omit<TextInputProps, 'style' | 'aria-label' | 'accessibilityLabel'> & {
  /** Rótulo visível acima do campo, também lido pelo leitor de tela. */
  label: string;
  /** Mensagem de erro. Aparece em texto (não só a borda vermelha) e é anunciada. */
  error?: string;
  /** Orientação curta abaixo do campo (ex.: "Use o e-mail do convite"). */
  hint?: string;
};

export function TextField({ label, error, hint, editable = true, ...inputProps }: TextFieldProps) {
  const colors = useThemeColors();
  const { focused, focusHandlers } = useFocusRing();
  const messageId = useId();
  const message = error ?? hint;

  const borderColor = error ? colors.error : focused ? colors.focus : colors.borderStrong;

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        {...inputProps}
        editable={editable}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        aria-disabled={!editable}
        placeholderTextColor={colors.textSecondary}
        onFocus={(event) => {
          focusHandlers.onFocus();
          inputProps.onFocus?.(event);
        }}
        onBlur={(event) => {
          focusHandlers.onBlur();
          inputProps.onBlur?.(event);
        }}
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: editable ? colors.surface : colors.surfaceMuted,
            borderColor,
            // Foco e erro engrossam a borda: a mudança não depende só da cor.
            borderWidth: focused || error ? 2 : 1,
          },
        ]}
      />
      {/* Região viva sempre montada (mesmo vazia): leitores de tela anunciam melhor quando
          o texto muda dentro dela do que quando ela já nasce com conteúdo. */}
      <View aria-live="polite">
        {message ? (
          <Text
            id={messageId}
            style={[styles.message, { color: error ? colors.error : colors.textSecondary }]}>
            {error ? `Erro: ${error}` : hint}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: textStyles.small,
  input: {
    ...textStyles.body,
    fontFamily,
    minHeight: minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    // O contorno de foco do navegador é trocado pela borda grossa na cor `focus`.
    outlineWidth: 0,
  },
  message: textStyles.small,
});
