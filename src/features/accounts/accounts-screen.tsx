import { useState } from 'react';

import { FutureAction } from '@/components/shell/future-action';
import { ScreenContainer } from '@/components/shell/screen-container';
import { Button, ListItem, Panel } from '@/components/ui';
import { formatMoney, sum } from '@/domain/money';
import { accounts } from '@/fixtures';

const available = accounts.filter((account) => account.includeInAvailable);
const investments = accounts.filter((account) => account.kind === 'investimento');

/**
 * Aba Contas (protótipo 10.4 "Minhas contas"): contas do disponível e investimentos, que ficam
 * ocultos por padrão (só visual, spec seção 6: não é proteção de privacidade). Dados fictícios.
 */
export function AccountsScreen() {
  const [showInvestments, setShowInvestments] = useState(false);
  const investmentsTotal = sum(
    investments.map((account) => account.balance),
    'BRL',
  );

  return (
    <ScreenContainer title="Contas">
      <Panel
        title="Disponível"
        value={formatMoney(
          sum(
            available.map((account) => account.balance),
            'BRL',
          ),
        )}>
        {available.map((account) => (
          <ListItem key={account.id} title={account.name} value={formatMoney(account.balance)} />
        ))}
      </Panel>

      <Panel
        title="Investimentos"
        value={showInvestments ? formatMoney(investmentsTotal) : '••••••'}
        detail={showInvestments ? 'Não entram no saldo disponível' : 'Oculto por padrão'}>
        {showInvestments
          ? investments.map((account) => (
              <ListItem key={account.id} title={account.name} value={formatMoney(account.balance)} />
            ))
          : null}
        <Button
          variant="secondary"
          label={showInvestments ? 'Ocultar investimentos' : 'Mostrar investimentos'}
          onPress={() => setShowInvestments((value) => !value)}
        />
      </Panel>

      <FutureAction label="Conciliar contas" stage="Etapa 06 (conciliação)" />
    </ScreenContainer>
  );
}
