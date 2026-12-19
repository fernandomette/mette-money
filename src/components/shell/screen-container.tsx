import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, type ComponentRef, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useBreakpoint } from '@/hooks/use-breakpoint';
import { maxContentWidth, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { useShell } from './shell-context';

// Na web, `tabIndex=-1` deixa o título receber foco por código (sem virar parada do Tab).
const focusableByCode = Platform.OS === 'web' ? { tabIndex: -1 as const } : {};

/**
 * Moldura de cada tela das abas: rolagem, largura máxima e o título (h1).
 * Ao aparecer depois de uma troca de aba pelo menu, leva o foco para o título, que o leitor de
 * tela anuncia. Também troca o título da aba do navegador ("Cartões · Mette Money").
 */
export function ScreenContainer({ title, children }: { title: string; children: ReactNode }) {
  const colors = useThemeColors();
  const shell = useShell();
  const breakpoint = useBreakpoint();
  const heading = useRef<ComponentRef<typeof Text>>(null);

  useFocusEffect(
    useCallback(() => {
      const focus = () => heading.current?.focus();
      shell.setHeadingFocuser(focus);
      if (Platform.OS === 'web') document.title = `${title} · Mette Money`;
      // O foco vai depois que a tela já apareceu (dentro do efeito), senão o navegador ignora.
      if (shell.consumeHeadingFocus()) focus();
      return () => shell.setHeadingFocuser(null);
    }, [shell, title]),
  );

  const padding = breakpoint === 'mobile' ? spacing.lg : spacing.xl;

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding }}>
      <View style={styles.content}>
        <Text
          ref={heading}
          role="heading"
          aria-level={1}
          {...focusableByCode}
          style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
        {children}
      </View>
    </ScrollView>
  );
}

/**
 * Grade de painéis: 1 coluna no celular, 2 no tablet, 3 no desktop.
 * Cada filho ocupa uma célula e cresce para preencher a linha.
 */
export function PanelGrid({ children }: { children: ReactNode[] }) {
  const breakpoint = useBreakpoint();
  const basis = { mobile: '100%', tablet: '45%', desktop: '30%' } as const;

  return (
    <View style={styles.grid}>
      {children.map((child, index) => (
        <View key={index} style={[styles.cell, { flexBasis: basis[breakpoint] }]}>
          {child}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center', gap: spacing.md },
  // O título recebe foco só por código: sem contorno (largura 0), pois não é um controle.
  title: { ...textStyles.title1, outlineWidth: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  cell: { flexGrow: 1, minWidth: 0 },
});
