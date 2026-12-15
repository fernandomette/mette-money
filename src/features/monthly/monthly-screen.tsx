import { useRouter } from 'expo-router';

import { ScreenContainer } from '@/components/shell/screen-container';
import { useShell } from '@/components/shell/shell-context';
import { Button, ListItem, Panel, SectionHeader } from '@/components/ui';
import { formatAmount, formatMoney, subtract } from '@/domain/money';
import { expenseGroups, previousPending, revenues } from '@/fixtures';

import { statusBadge } from './status';

/** Aba Mensal (protótipo 10.2 "Planejamento mensal" e "Receitas"), com dados fictícios. */
export function MonthlyScreen() {
  const router = useRouter();
  const shell = useShell();

  return (
    <ScreenContainer title="Mensal">
      <SectionHeader title="Despesas" />
      {expenseGroups.map((group) => (
        <Panel key={group.id} title={group.title}>
          {group.expenses.map((expense) => (
            <ListItem
              key={expense.id}
              title={expense.name}
              detail={expense.detail}
              value={formatMoney(expense.amount)}
              status={statusBadge(expense.status)}
            />
          ))}
          {group.budgets.map((budget) => {
            // Livre = orçamento - (gasto no cartão + pago direto): o orçamento não é obrigação extra.
            const free = subtract(subtract(budget.budget, budget.onCard), budget.paidDirectly);
            return (
              <ListItem
                key={budget.id}
                title={budget.name}
                detail={`Orçamento ${formatAmount(budget.budget)} · Cartão ${formatAmount(budget.onCard)} · Livre ${formatAmount(free)}`}
                value={`${formatMoney(budget.paidDirectly)} pagos`}
              />
            );
          })}
        </Panel>
      ))}

      <Panel title="Pendências anteriores" detail="Aparecem aqui uma vez, sem duplicar a obrigação">
        {previousPending.map((expense) => (
          <ListItem
            key={expense.id}
            title={expense.name}
            detail={expense.detail}
            value={formatMoney(expense.amount)}
            status={statusBadge(expense.status)}
          />
        ))}
      </Panel>

      <SectionHeader title="Receitas" />
      <Panel>
        {revenues.map((revenue) => (
          <ListItem
            key={revenue.id}
            title={revenue.name}
            detail={revenue.detail}
            value={formatMoney(revenue.amount)}
            status={statusBadge(revenue.status)}
          />
        ))}
      </Panel>

      <Button
        label="Adicionar despesa ou receita"
        accessibilityHint="Abre a aba Lançar"
        onPress={() => {
          shell.requestHeadingFocus();
          router.navigate(`/w/${shell.workspace.id}/new`);
        }}
      />
    </ScreenContainer>
  );
}
