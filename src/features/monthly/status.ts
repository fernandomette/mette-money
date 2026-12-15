import type { StatusBadgeProps } from '@/components/ui';
import type { FixtureStatus } from '@/fixtures';

/** Selo de status das contas e receitas: sempre com texto, não só a cor. */
export function statusBadge(status: FixtureStatus): StatusBadgeProps {
  switch (status) {
    case 'pago':
      return { tone: 'success', label: 'Pago' };
    case 'recebido':
      return { tone: 'success', label: 'Recebido' };
    case 'pendente':
      return { tone: 'warning', label: 'Pendente' };
    case 'vencido':
      return { tone: 'error', label: 'Vencido' };
  }
}
