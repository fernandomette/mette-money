import { useId } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { radius, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { Button } from './button';

export type ConfirmDialogProps = {
  /** Mostra ou esconde o diálogo. Quem abre o diálogo controla este valor. */
  visible: boolean;
  /** Pergunta direta ("Excluir o lançamento Energia?"). */
  title: string;
  /** Consequência da ação ("O lançamento sai do mês de dezembro. Isso não pode ser desfeito."). */
  message: string;
  /** Verbo da ação, nunca "Ok" ou "Sim" ("Excluir lançamento"). */
  confirmLabel: string;
  cancelLabel?: string;
  /** true (padrão) para ações irreversíveis: o botão de confirmar usa a cor de perigo. */
  destructive?: boolean;
  /** Mostra "carregando" no botão de confirmar enquanto a ação acontece. */
  loading?: boolean;
  onConfirm: () => void;
  /** Chamado no botão Cancelar, na tecla Escape (web) e no botão Voltar (Android), exceto durante `loading`. */
  onCancel: () => void;
};

/**
 * Diálogo de confirmação para ações importantes ou irreversíveis (excluir, arquivar, sair).
 *
 * Acessibilidade (o `Modal` do React Native / react-native-web faz a parte de foco):
 * - é um `dialog` modal (`aria-modal`) com nome = título e descrição = mensagem;
 * - ao abrir, o foco vai para o primeiro botão, que é **Cancelar**: um Enter distraído não apaga nada;
 * - Tab e Shift+Tab ficam presos dentro do diálogo; Escape cancela;
 * - ao fechar, o foco volta para o controle que abriu o diálogo.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancelar',
  destructive = true,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const colors = useThemeColors();
  const titleId = useId();
  const messageId = useId();

  return (
    <Modal
      visible={visible}
      transparent
      // Sem animação: aparece na hora e respeita quem pede menos movimento.
      animationType="none"
      // Enquanto a ação acontece, Escape/Voltar não fecham: o diálogo não pode sumir dando a
      // entender que foi cancelado enquanto a operação (talvez financeira) segue.
      onRequestClose={() => {
        if (!loading) onCancel();
      }}
      aria-labelledby={titleId}
      aria-describedby={messageId}>
      <View style={styles.overlay}>
        {/* Fundo escurecido: só visual, sem cor solta (é o verde da marca com transparência). */}
        <View aria-hidden style={[StyleSheet.absoluteFill, styles.scrim, { backgroundColor: colors.brand }]} />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text id={titleId} role="heading" aria-level={2} style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>
          <Text id={messageId} style={[styles.message, { color: colors.text }]}>
            {message}
          </Text>
          <View style={styles.actions}>
            {/* Cancelar vem primeiro no código: é o botão que recebe o foco ao abrir. */}
            <Button label={cancelLabel} variant="secondary" onPress={onCancel} disabled={loading} />
            <Button
              label={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              onPress={onConfirm}
              loading={loading}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  scrim: { opacity: 0.6 },
  card: {
    width: '100%',
    // Largura confortável de leitura para um diálogo curto.
    maxWidth: 480,
    padding: spacing.xl,
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  title: textStyles.title3,
  message: textStyles.body,
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: spacing.sm },
});
