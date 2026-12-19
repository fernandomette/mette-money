import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FutureAction } from '@/components/shell/future-action';
import { ScreenContainer } from '@/components/shell/screen-container';
import { ListItem, Panel } from '@/components/ui';
import { useFocusRing } from '@/components/ui/use-focus-ring';
import { formatMoney } from '@/domain/money';
import { billingGroups, invoiceTotal, type FixtureBillingGroup } from '@/fixtures';
import { minTouchTarget, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

/**
 * Aba Cartões (protótipo 10.3): um painel por grupo de faturamento, com a fatura consolidada
 * e os cartões do grupo, que abrem e fecham. Dados fictícios.
 */
export function CardsScreen() {
  return (
    <ScreenContainer title="Cartões">
      {billingGroups.map((group, index) => (
        <BillingGroupPanel key={group.id} group={group} initiallyOpen={index === 0} />
      ))}
      <FutureAction label="Adicionar cartão" stage="Etapa 05 (cartões e faturas)" />
    </ScreenContainer>
  );
}

function BillingGroupPanel({ group, initiallyOpen }: { group: FixtureBillingGroup; initiallyOpen: boolean }) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(initiallyOpen);
  const { focusStyle, focusHandlers } = useFocusRing();
  const count = group.cards.length;
  const cardsLabel = `${count} ${count === 1 ? 'cartão' : 'cartões'}`;

  return (
    <Panel
      title={group.title}
      value={formatMoney(invoiceTotal(group))}
      detail={`Fatura consolidada · ${cardsLabel} · vence ${group.dueDate}`}>
      <Pressable
        role="button"
        aria-expanded={open}
        aria-label={`${open ? 'Ocultar' : 'Mostrar'} ${cardsLabel} de ${group.title}`}
        onPress={() => setOpen((value) => !value)}
        {...focusHandlers}
        style={[styles.toggle, focusStyle]}>
        <Text aria-hidden style={[textStyles.bodyStrong, { color: colors.action }]}>
          {open ? '▾' : '▸'}
        </Text>
        <Text style={[textStyles.bodyStrong, { color: colors.action }]}>
          {open ? 'Ocultar cartões' : 'Ver cartões'}
        </Text>
      </Pressable>
      {open ? (
        <View>
          {group.cards.map((card) => (
            <ListItem key={card.id} title={card.name} value={formatMoney(card.pending)} />
          ))}
        </View>
      ) : null}
    </Panel>
  );
}

const styles = StyleSheet.create({
  toggle: { minHeight: minTouchTarget, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
