import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { minTouchTarget, radius, spacing, textStyles, type ThemeColors } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { useFocusRing } from './use-focus-ring';

export type AlertTone = 'info' | 'success' | 'warning' | 'error';

export type AlertBannerProps = {
  tone: AlertTone;
  /** Frase curta que resume o alerta ("Lançamento salvo"). */
  title: string;
  /** Explicação ou próximo passo ("A fatura de dezembro foi atualizada."). */
  message?: string;
  /** Conteúdo extra abaixo da mensagem (ex.: a lista de erros do formulário). */
  children?: ReactNode;
  /** Se informado, mostra o botão "Fechar alerta". */
  onDismiss?: () => void;
  testID?: string;
};

/**
 * Como cada tom aparece. O tom nunca depende só da cor: tem símbolo e uma palavra em texto
 * ("Erro:", "Atenção:"...), lida pelo leitor de tela antes do título.
 */
const tones: Record<AlertTone, { icon: string; prefix: string }> = {
  info: { icon: 'i', prefix: 'Informação' },
  success: { icon: '✓', prefix: 'Sucesso' },
  warning: { icon: '!', prefix: 'Atenção' },
  error: { icon: '✕', prefix: 'Erro' },
};

function toneColor(colors: ThemeColors, tone: AlertTone) {
  return { info: colors.action, success: colors.success, warning: colors.warning, error: colors.error }[
    tone
  ];
}

/**
 * Alerta de informação, sucesso, aviso ou erro.
 *
 * Leitor de tela: erro e aviso usam `role="alert"` (anúncio imediato, interrompe a leitura);
 * informação e sucesso usam `role="status"` (anúncio educado, espera a leitura atual terminar).
 * Para o anúncio acontecer, o alerta deve aparecer (ser montado) depois que a tela já abriu.
 */
export function AlertBanner({ tone, title, message, children, onDismiss, testID }: AlertBannerProps) {
  const colors = useThemeColors();
  const color = toneColor(colors, tone);
  const { icon, prefix } = tones[tone];
  const urgent = tone === 'error' || tone === 'warning';

  return (
    <View
      role={urgent ? 'alert' : 'status'}
      aria-live={urgent ? 'assertive' : 'polite'}
      testID={testID}
      style={[styles.banner, { backgroundColor: colors.surface, borderColor: color }]}>
      <Text aria-hidden style={[styles.icon, { color, borderColor: color }]}>
        {icon}
      </Text>
      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.text }]}>
          <Text style={{ color }}>{prefix}: </Text>
          {title}
        </Text>
        {message ? <Text style={[styles.message, { color: colors.text }]}>{message}</Text> : null}
        {children}
      </View>
      {onDismiss ? <DismissButton title={title} onPress={onDismiss} /> : null}
    </View>
  );
}

function DismissButton({ title, onPress }: { title: string; onPress: () => void }) {
  const colors = useThemeColors();
  const { focusStyle, focusHandlers } = useFocusRing();

  return (
    <Pressable
      role="button"
      // O nome diz qual alerta fecha, porque pode haver mais de um na tela.
      aria-label={`Fechar alerta: ${title}`}
      onPress={onPress}
      {...focusHandlers}
      style={[styles.dismiss, focusStyle]}>
      <Text aria-hidden style={[styles.dismissText, { color: colors.textSecondary }]}>
        ✕
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    // Faixa grossa à esquerda: identifica o alerta mesmo para quem não distingue a cor.
    borderLeftWidth: spacing.xs,
    borderRadius: radius.sm,
  },
  icon: {
    ...textStyles.bodyStrong,
    width: spacing.xl,
    height: spacing.xl,
    lineHeight: spacing.xl - 2,
    textAlign: 'center',
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  body: { flex: 1, gap: spacing.xs },
  title: textStyles.bodyStrong,
  message: textStyles.body,
  dismiss: {
    minWidth: minTouchTarget,
    minHeight: minTouchTarget,
    marginTop: -spacing.md,
    marginRight: -spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  dismissText: textStyles.bodyStrong,
});
