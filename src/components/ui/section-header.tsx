import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

export type SectionHeaderProps = {
  title: string;
  /** Nível do título para o leitor de tela (2 = seção da tela, 3 = subseção). */
  level?: 2 | 3;
  /** Ação opcional à direita (ex.: um <Button variant="secondary" />). */
  action?: ReactNode;
};

/** Cabeçalho de seção: título que o leitor de tela reconhece como "título", para navegar por seções. */
export function SectionHeader({ title, level = 2, action }: SectionHeaderProps) {
  const colors = useThemeColors();

  return (
    <View style={styles.row}>
      <Text
        role="heading"
        aria-level={level}
        style={[level === 2 ? styles.h2 : styles.h3, { color: colors.text }]}>
        {title}
      </Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  h2: textStyles.title3,
  h3: textStyles.bodyStrong,
});
