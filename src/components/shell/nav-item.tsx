import type { TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentRef, Ref } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';

import { useFocusRing } from '@/components/ui/use-focus-ring';
import { fontWeight, minTouchTarget, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { useShell } from './shell-context';

// O expo-router declara o `ref` com o tipo do componente `View`, mas o que chega é o elemento do
// `Pressable`. Aqui o `ref` ganha o tipo real, sem precisar de conversão (cast).
export type NavItemProps = Omit<TabTriggerSlotProps, 'ref'> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  label: string;
  /** `bottom`: menu inferior do celular. `side`: menu lateral do tablet/desktop. */
  variant: 'bottom' | 'side';
};

/**
 * Item do menu principal. É um LINK (na web vira `<a href>`): o leitor de tela anuncia "link",
 * o Enter abre e dá para abrir em outra aba do navegador. A aba ativa não depende só da cor:
 * - `aria-current="page"` (o leitor de tela diz "página atual");
 * - texto em negrito;
 * - barra indicadora (em cima no menu inferior, à esquerda no lateral);
 * - fundo de item selecionado.
 *
 * Recebe do `TabTrigger` (expo-router) `href`, `isFocused` (aba ativa) e `onPress` (troca de aba).
 */
export function NavItem({ label, variant, isFocused, onPress, ref, ...props }: NavItemProps) {
  const colors = useThemeColors();
  const shell = useShell();
  const { focusStyle, focusHandlers } = useFocusRing();
  const active = Boolean(isFocused);

  // `aria-current` é aceito pelo react-native-web, mas não está nos tipos do React Native:
  // por isso entra espalhado (`{...current}`), e não como propriedade escrita direto no JSX.
  const current = { 'aria-current': active ? 'page' : undefined };

  return (
    <Pressable
      {...props}
      {...current}
      ref={ref}
      role="link"
      onPress={(event: GestureResponderEvent) => {
        if (!active) shell.requestHeadingFocus();
        onPress?.(event);
      }}
      {...focusHandlers}
      // Estilo em objeto único (flatten): o Slot do TabTrigger mistura estilos com `{...a, ...b}`,
      // o que perde estilos em lista ou em função e quebra a página na web.
      style={StyleSheet.flatten([
        styles.item,
        variant === 'bottom' ? styles.bottom : styles.side,
        active && { backgroundColor: colors.surfaceSelected },
        focusStyle,
      ])}>
      <View
        aria-hidden
        style={[
          variant === 'bottom' ? styles.barBottom : styles.barSide,
          { backgroundColor: active ? colors.action : 'transparent' },
        ]}
      />
      <Text
        numberOfLines={1}
        style={[
          variant === 'bottom' ? styles.labelBottom : styles.labelSide,
          { color: active ? colors.text : colors.textSecondary },
          active && styles.labelActive,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // flexDirection e justifyContent explícitos: o TabTrigger injeta 'row' e 'space-between'.
  item: { minHeight: minTouchTarget, flexDirection: 'column', justifyContent: 'center', textDecorationLine: 'none' },
  bottom: { flex: 1, minHeight: 56, alignItems: 'center', paddingHorizontal: spacing.xs },
  side: { paddingLeft: spacing.lg, paddingRight: spacing.md, borderRadius: spacing.sm },
  barBottom: { position: 'absolute', top: 0, left: spacing.sm, right: spacing.sm, height: 3, borderRadius: 2 },
  barSide: { position: 'absolute', left: 0, top: spacing.sm, bottom: spacing.sm, width: 4, borderRadius: 2 },
  labelBottom: { ...textStyles.caption, fontSize: 13, textAlign: 'center' },
  labelSide: textStyles.body,
  labelActive: { fontWeight: fontWeight.bold },
});
