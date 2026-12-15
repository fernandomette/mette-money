import { StyleSheet, Text, View } from 'react-native';

import { spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { AlertBanner } from './alert-banner';

export type FormErrorSummaryProps = {
  /** Mensagens de erro, na ordem dos campos (ex.: `form.errorList.map((e) => e.message)`). */
  messages: readonly string[];
  /**
   * Número do envio (`form.submitCount`). A cada novo envio com erro o resumo é recriado,
   * e o leitor de tela anuncia de novo, mesmo que os erros sejam os mesmos.
   */
  submitCount: number;
};

/**
 * Resumo dos erros do formulário, mostrado acima do botão de enviar.
 * É um alerta (`role="alert"`): o leitor de tela anuncia quantos e quais campos corrigir
 * assim que o envio falha. Cada campo também mostra o próprio erro (no `TextField`).
 */
export function FormErrorSummary({ messages, submitCount }: FormErrorSummaryProps) {
  const colors = useThemeColors();
  if (messages.length === 0) return null;

  const title = messages.length === 1 ? 'Corrija 1 campo' : `Corrija ${messages.length} campos`;

  return (
    <AlertBanner key={submitCount} tone="error" title={title}>
      <View role="list" style={styles.list}>
        {/* A mesma mensagem pode aparecer em dois campos: a posição entra na chave. */}
        {messages.map((message, index) => (
          <Text key={`${index}-${message}`} role="listitem" style={[styles.item, { color: colors.text }]}>
            {`• ${message}`}
          </Text>
        ))}
      </View>
    </AlertBanner>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.xs },
  item: textStyles.body,
});
