import { useLocalSearchParams } from 'expo-router';

import {
  resolveWorkspaceScenarioName,
  workspaceScenarios,
  type WorkspaceScenario,
  type WorkspaceScenarioName,
} from '@/fixtures/workspaces';

/**
 * Cenário fictício da tela, lido de `?cenario=` (DADOS FICTÍCIOS, Etapa 01).
 * Na Etapa 02 este hook dá lugar aos vínculos reais vindos da API.
 */
export function useWorkspaceScenario(): { name: WorkspaceScenarioName; scenario: WorkspaceScenario } {
  const params = useLocalSearchParams<{ cenario?: string | string[] }>();
  const name = resolveWorkspaceScenarioName(params.cenario);
  return { name, scenario: workspaceScenarios[name] };
}
