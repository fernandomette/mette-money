import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Coluna estreita: as telas de acesso e ambientes são curtas, linhas longas cansam a leitura. */
const larguraMaxima = 480;

export type TelaCheiaProps = {
  /** Título da tela. É o `h1` para o leitor de tela. */
  title: string;
  /** Frase de apoio logo abaixo do título. */
  subtitle?: string;
  children: ReactNode;
};

/**
 * Moldura das telas sem barra de navegação (spec seção 10.1, `nav={false}`):
 * fundo do tema, conteúdo centralizado e com rolagem, respeitando as bordas do aparelho.
 */
export function TelaCheia({ title, subtitle, children }: TelaCheiaProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl },
      ]}>
      <View style={styles.column}>
        <Text role="heading" aria-level={1} style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
        {children}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: spacing.lg, alignItems: 'center' },
  column: { width: '100%', maxWidth: larguraMaxima, gap: spacing.lg },
  title: textStyles.title1,
  subtitle: textStyles.body,
});
