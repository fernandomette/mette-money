import { useLocalSearchParams } from 'expo-router';

import {
  resolveWorkspaceScenarioName,
  workspaceScenarios,
  type WorkspaceScenario,
  type WorkspaceScenarioName,
} from '@/fixtures/workspaces';

/**
 * Cenário fictício da tela, lido de `?cenario=` (DADOS FICTÍCIOS, Etapa 01).
 * TODO(#22): remover este hook e as fixtures quando os vínculos e a autorização de criação vierem
 * da API. Autorização de verdade é validada no servidor, nunca pela URL.
 */
export function useWorkspaceScenario(): { name: WorkspaceScenarioName; scenario: WorkspaceScenario } {
  const params = useLocalSearchParams<{ cenario?: string | string[] }>();
  const name = resolveWorkspaceScenarioName(params.cenario);
  return { name, scenario: workspaceScenarios[name] };
}
