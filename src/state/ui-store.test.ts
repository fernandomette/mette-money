import { beforeEach, describe, expect, it } from 'vitest';

import { period } from '@/domain/period';

import { useUiStore } from './ui-store';

describe('useUiStore (estado de interface)', () => {
  beforeEach(() => useUiStore.getState().reset());

  it('começa sem ambiente e no mês atual', () => {
    const state = useUiStore.getState();
    expect(state.activeWorkspaceId).toBeNull();
    expect(state.selectedPeriod.month).toBeGreaterThanOrEqual(1);
    expect(state.sidebarCollapsed).toBe(false);
  });

  it('troca de período virando o ano', () => {
    const { setPeriod, goToNextPeriod, goToPreviousPeriod } = useUiStore.getState();
    setPeriod(period(2026, 12));
    goToNextPeriod();
    expect(useUiStore.getState().selectedPeriod).toEqual({ year: 2027, month: 1 });
    goToPreviousPeriod();
    goToPreviousPeriod();
    expect(useUiStore.getState().selectedPeriod).toEqual({ year: 2026, month: 11 });
  });

  it('reset (ao sair) esquece o ambiente e o menu', () => {
    const s = useUiStore.getState();
    s.setActiveWorkspace('familia-demo');
    s.toggleSidebar();
    s.reset();
    expect(useUiStore.getState().activeWorkspaceId).toBeNull();
    expect(useUiStore.getState().sidebarCollapsed).toBe(false);
  });

  it('só guarda dados de interface (nada de token, sessão ou lista da API)', () => {
    const dataKeys = Object.entries(useUiStore.getState())
      .filter(([, value]) => typeof value !== 'function')
      .map(([key]) => key)
      .sort();
    expect(dataKeys).toEqual(['activeWorkspaceId', 'selectedPeriod', 'sidebarCollapsed']);
  });
});
