import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useFocusRing } from '@/components/ui/use-focus-ring';
import type { FixtureWorkspace } from '@/fixtures';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useIsClient } from '@/hooks/use-is-client';
import { radius, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { AppHeader } from './app-header';
import { NavItem } from './nav-item';
import { navItems } from './nav-items';
import { ShellProvider, useShell } from './shell-context';

/**
 * Casca do app de um ambiente: cabeçalho + menu principal + tela da aba ativa.
 *
 * Menu responsivo (spec seção 10):
 * - celular (< 768px): menu INFERIOR, depois do conteúdo;
 * - tablet (768–1023px): menu LATERAL estreito; desktop (>= 1024px): menu lateral largo.
 *
 * Usa as abas "headless" do expo-router (`expo-router/ui`) em todas as plataformas: elas só
 * cuidam da navegação, e o visual (lateral ou inferior) é nosso. As `NativeTabs` não fazem
 * menu lateral. Rotas novas dentro de `/w/[workspaceId]/` precisam de um `TabTrigger` aqui
 * (mesmo que escondido), senão as abas redirecionam para a primeira.
 */
export function AppShell({ workspace }: { workspace: FixtureWorkspace }) {
  const colors = useThemeColors();
  // O layout depende da largura da janela, que o servidor (web) não conhece: desenha só no navegador.
  const isClient = useIsClient();
  if (!isClient) return <View style={[styles.root, { backgroundColor: colors.background }]} />;

  return (
    <ShellProvider workspace={workspace}>
      <ShellLayout workspace={workspace} />
    </ShellProvider>
  );
}

function ShellLayout({ workspace }: { workspace: FixtureWorkspace }) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const breakpoint = useBreakpoint();
  const side = breakpoint !== 'mobile';
  const variant = side ? 'side' : 'bottom';

  // Os gatilhos ficam declarados aqui (não dentro de outro componente) porque o expo-router
  // descobre as abas lendo os filhos de <Tabs>.
  const triggers = navItems.map((item) => (
    <TabTrigger key={item.name} name={item.name} href={`/w/${workspace.id}/${item.name}`} asChild>
      <NavItem label={item.label} variant={variant} />
    </TabTrigger>
  ));

  // O próprio <Tabs> é a moldura (linha no tablet/desktop, coluna no celular): o expo-router só
  // encontra os TabTrigger em filhos diretos de <Tabs>, de fragmentos ou de <TabList>, nunca
  // dentro de uma <View> comum.
  return (
    <Tabs style={[styles.root, side && styles.rootSide, { backgroundColor: colors.background }]}>
      <SkipLink />
      {side ? (
        // Filho de Slot (asChild): estilo em objeto único, ver NavItem.
        <TabList asChild>
          <View
            role="navigation"
            aria-label="Navegação principal"
            testID="menu-principal"
            style={StyleSheet.flatten([
              styles.sideNav,
              { width: breakpoint === 'desktop' ? 240 : 200, paddingTop: insets.top + spacing.lg },
              { backgroundColor: colors.surface, borderRightColor: colors.border },
            ])}>
            <Text style={[styles.brand, { color: colors.text }]}>Mette Money</Text>
            {triggers}
          </View>
        </TabList>
      ) : null}

      <View style={styles.main}>
        <AppHeader showBrand={!side} />
        <View role="main" style={styles.main}>
          <TabSlot style={styles.slot} />
        </View>
      </View>

      {!side ? (
        <TabList asChild>
          <View
            role="navigation"
            aria-label="Navegação principal"
            testID="menu-principal"
            style={StyleSheet.flatten([
              styles.bottomNav,
              { paddingBottom: insets.bottom },
              { backgroundColor: colors.surface, borderTopColor: colors.border },
            ])}>
            {triggers}
          </View>
        </TabList>
      ) : null}
    </Tabs>
  );
}

/**
 * "Pular para o conteúdo" (WCAG 2.4.1): primeiro item do Tab na web, invisível até receber foco.
 * Leva o foco direto ao título da tela, sem passar pelo menu.
 */
function SkipLink() {
  const colors = useThemeColors();
  const shell = useShell();
  const { focused, focusStyle, focusHandlers } = useFocusRing();

  if (Platform.OS !== 'web') return null;

  return (
    <Pressable
      role="link"
      onPress={() => shell.focusHeading()}
      // Sem `href`, o react-native-web não aciona o onPress com Enter num `role="link"`:
      // tratamos o Enter aqui, como um link de verdade faria.
      onKeyDown={(event) => {
        if (event.nativeEvent.key === 'Enter') {
          event.preventDefault();
          shell.focusHeading();
        }
      }}
      {...focusHandlers}
      style={[
        focused ? [styles.skipVisible, { backgroundColor: colors.surface }] : styles.skipHidden,
        focusStyle,
      ]}>
      <Text style={[textStyles.bodyStrong, { color: colors.action }]}>Pular para o conteúdo</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'column' },
  rootSide: { flexDirection: 'row' },
  main: { flex: 1, minWidth: 0 },
  slot: { flex: 1 },
  sideNav: { flexDirection: 'column', justifyContent: 'flex-start', borderRightWidth: 1, paddingHorizontal: spacing.sm, gap: spacing.xs },
  brand: { ...textStyles.title3, paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
  bottomNav: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1 },
  skipHidden: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
  skipVisible: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    zIndex: 10,
    padding: spacing.md,
    borderRadius: radius.sm,
  },
});
