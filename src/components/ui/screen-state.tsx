import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { minTouchTarget, radius, spacing, textStyles, type ThemeColors } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { Button } from './button';
import { SectionHeader } from './section-header';

/**
 * Estados de tela padronizados (spec seção 10): toda tela mostra carregando, vazio, erro,
 * sem conexão, conflito de versão, sem acesso e sucesso do mesmo jeito.
 */
export type ScreenStateKind =
  | 'loading'
  | 'empty'
  | 'error'
  | 'offline'
  | 'conflict'
  | 'forbidden'
  | 'success';

export type ScreenStateAction = {
  label: string;
  onPress: () => void;
  /** Explica o resultado quando o rótulo não basta. */
  accessibilityHint?: string;
};

export type ScreenStateProps = {
  kind: ScreenStateKind;
  /** Troca o título padrão do estado (ex.: "Nenhuma despesa em dezembro"). */
  title?: string;
  /** Troca o texto de apoio padrão. */
  message?: string;
  /** Ação principal (ex.: "Tentar de novo", "Adicionar despesa"). */
  action?: ScreenStateAction;
  /** Ação de apoio (ex.: "Voltar", "Trocar ambiente"). */
  secondaryAction?: ScreenStateAction;
  testID?: string;
};

type Tone = 'neutral' | 'error' | 'warning' | 'success';

type StateDefaults = {
  title: string;
  message: string;
  tone: Tone;
  /** Símbolo visual: pista além da cor. Fica oculto para o leitor de tela, que lê o título. */
  icon: string;
  /** alert: o leitor de tela interrompe e anuncia na hora. status: anuncia quando puder. */
  role: 'alert' | 'status';
};

/** Textos e comportamento padrão de cada estado. Só textos genéricos, sem dados reais. */
export const screenStateDefaults: Record<ScreenStateKind, StateDefaults> = {
  loading: {
    title: 'Carregando',
    message: 'Buscando as informações deste ambiente.',
    tone: 'neutral',
    icon: '…',
    role: 'status',
  },
  empty: {
    title: 'Nada por aqui ainda',
    message: 'Quando houver registros, eles aparecem nesta tela.',
    tone: 'neutral',
    icon: '○',
    role: 'status',
  },
  error: {
    title: 'Não foi possível carregar',
    message: 'Algo deu errado. Seus dados não foram alterados. Tente de novo.',
    tone: 'error',
    icon: '✕',
    role: 'alert',
  },
  offline: {
    title: 'Sem conexão',
    message: 'Confira sua internet. Nada foi salvo enquanto você estava sem conexão.',
    tone: 'warning',
    icon: '!',
    role: 'alert',
  },
  conflict: {
    title: 'Registro alterado por outra pessoa',
    message: 'Esta informação mudou desde que você abriu a tela. Recarregue para ver a versão atual.',
    tone: 'warning',
    icon: '⇄',
    role: 'alert',
  },
  forbidden: {
    title: 'Sem acesso',
    message: 'Você não tem permissão para ver esta informação neste ambiente.',
    tone: 'error',
    icon: '⊘',
    role: 'alert',
  },
  success: {
    title: 'Tudo certo',
    message: 'A operação foi concluída.',
    tone: 'success',
    icon: '✓',
    role: 'status',
  },
};

function toneColor(colors: ThemeColors, tone: Tone) {
  return { neutral: colors.textSecondary, error: colors.error, warning: colors.warning, success: colors.success }[
    tone
  ];
}

/** Mostra um estado de tela com título, texto e ações opcionais, anunciado ao leitor de tela. */
export function ScreenState({ kind, title, message, action, secondaryAction, testID }: ScreenStateProps) {
  const colors = useThemeColors();
  const defaults = screenStateDefaults[kind];
  const color = toneColor(colors, defaults.tone);
  const isLoading = kind === 'loading';

  return (
    <View
      role={defaults.role}
      // Na web, o `role` já basta para o anúncio. No Android, o React Native converte o `aria-live`
      // em `accessibilityLiveRegion`; sem ele, o TalkBack não anuncia a troca de estado.
      aria-live={defaults.role === 'alert' ? 'assertive' : 'polite'}
      aria-busy={isLoading}
      testID={testID}
      style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.iconCircle, { borderColor: color }]}>
        {isLoading ? (
          <ActivityIndicator size="small" color={color} />
        ) : (
          <Text aria-hidden style={[styles.icon, { color }]}>
            {defaults.icon}
          </Text>
        )}
      </View>
      <SectionHeader title={title ?? defaults.title} />
      <Text style={[styles.message, { color: colors.textSecondary }]}>{message ?? defaults.message}</Text>
      {action || secondaryAction ? (
        <View style={styles.actions}>
          {action ? (
            <Button
              label={action.label}
              onPress={action.onPress}
              accessibilityHint={action.accessibilityHint}
            />
          ) : null}
          {secondaryAction ? (
            <Button
              label={secondaryAction.label}
              variant="secondary"
              onPress={secondaryAction.onPress}
              accessibilityHint={secondaryAction.accessibilityHint}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.xl,
    gap: spacing.xs,
  },
  iconCircle: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: minTouchTarget / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { ...textStyles.title3, textAlign: 'center' },
  message: { ...textStyles.body, textAlign: 'center' },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
});
