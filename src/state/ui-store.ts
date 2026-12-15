/**
 * Estado de INTERFACE do app com Zustand (card #18).
 *
 * Regra do card (roadmap seção 3, item 5): Zustand só guarda o que é da tela, nunca dado do
 * servidor. O que vem da API (ambientes, contas, lançamentos, sessão) mora no cache do TanStack
 * Query (`src/services/query`), que sabe buscar de novo, invalidar e limpar.
 *
 * Entra aqui: ambiente escolhido, período em foco, menu lateral recolhido.
 * NÃO entra: token, sessão, listas da API, valores em dinheiro.
 * Sem `persist`: nada vai para o armazenamento do navegador (spec seção 2).
 */
import { create } from 'zustand';

import { nextPeriod, periodOf, previousPeriod, type Period } from '@/domain/period';

/** Fuso usado antes de haver ambiente escolhido. Ao entrar num ambiente, vale o fuso dele. */
export const DEFAULT_TIMEZONE = 'America/Sao_Paulo';

type UiData = {
  /** Ambiente que a pessoa está vendo. A URL é a fonte principal; aqui fica o último escolhido. */
  activeWorkspaceId: string | null;
  /** Mês em foco no cabeçalho e no mensal. */
  selectedPeriod: Period;
  /** Menu lateral recolhido (desktop). */
  sidebarCollapsed: boolean;
};

type UiActions = {
  setActiveWorkspace(workspaceId: string | null): void;
  setPeriod(period: Period): void;
  goToNextPeriod(): void;
  goToPreviousPeriod(): void;
  toggleSidebar(): void;
  /** Volta ao estado inicial. Chamado ao sair da conta. */
  reset(): void;
};

export type UiState = UiData & UiActions;

function initialData(now: Date = new Date()): UiData {
  return {
    activeWorkspaceId: null,
    selectedPeriod: periodOf(now, DEFAULT_TIMEZONE),
    sidebarCollapsed: false,
  };
}

export const useUiStore = create<UiState>()((set) => ({
  ...initialData(),
  setActiveWorkspace: (activeWorkspaceId) => set({ activeWorkspaceId }),
  setPeriod: (selectedPeriod) => set({ selectedPeriod }),
  goToNextPeriod: () => set((s) => ({ selectedPeriod: nextPeriod(s.selectedPeriod) })),
  goToPreviousPeriod: () => set((s) => ({ selectedPeriod: previousPeriod(s.selectedPeriod) })),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  reset: () => set(initialData()),
}));
