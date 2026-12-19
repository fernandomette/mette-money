import { describe, expect, it } from 'vitest';

import { statusBadge } from './status';

describe('selo de status das contas e receitas', () => {
  it.each([
    ['pago', 'success', 'Pago'],
    ['recebido', 'success', 'Recebido'],
    ['pendente', 'warning', 'Pendente'],
    ['vencido', 'error', 'Vencido'],
  ] as const)('%s vira tom %s com o texto "%s"', (status, tone, label) => {
    expect(statusBadge(status)).toEqual({ tone, label });
  });
});
