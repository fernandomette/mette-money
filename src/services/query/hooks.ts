/**
 * Hooks de dados remotos (card #18): as telas usam estes, não os adaptadores direto.
 *
 * Cada hook devolve o resultado do TanStack Query (`data`, `isPending`, `error`...). Para mostrar
 * o estado da tela, combine com `screenKindForError(error)` (`@/domain/errors`) e o
 * `ScreenStateGate` do card #13.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';

import { useUiStore } from '@/state/ui-store';
import type { CreateWorkspaceInput } from '@/schemas/workspace';

import { useServices } from '../provider';
import { clearAllData, clearWorkspaceData } from './query-client';
import { queryKeys } from './query-keys';

/** Sessão atual (ou `null`). Atualiza sozinho quando o adaptador avisa uma mudança. */
export function useSession() {
  const { session } = useServices();
  const client = useQueryClient();

  useEffect(
    () => session.onChange((next) => client.setQueryData(queryKeys.session(), next)),
    [session, client],
  );

  return useQuery({ queryKey: queryKeys.session(), queryFn: () => session.getSession() });
}

/** Vínculos da pessoa logada com os ambientes (card #15: /workspaces). */
export function useWorkspaces() {
  const { backend } = useServices();
  const { data: session } = useSession();
  const userId = session?.userId ?? null;

  return useQuery({
    queryKey: queryKeys.memberships(userId ?? 'sem-sessao'),
    queryFn: () => backend.listWorkspaces(),
    enabled: userId !== null,
  });
}

/** Cria ambiente e atualiza a lista de vínculos. */
export function useCreateWorkspace() {
  const { backend } = useServices();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWorkspaceInput) => backend.createWorkspace(input),
    onSuccess: () => client.invalidateQueries({ queryKey: ['user'] }),
  });
}

/** Sair: encerra a sessão, apaga todo o cache e o estado de interface (spec seção 2). */
export function useSignOut() {
  const { session } = useServices();
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => session.signOut(),
    onSettled: () => {
      clearAllData(client);
      useUiStore.getState().reset();
    },
  });
}

/**
 * Troca de ambiente sem logout (spec seção 3): apaga do cache os dados do ambiente anterior
 * antes de mudar, para nenhuma tela mostrar dados do ambiente antigo.
 */
export function useSwitchWorkspace() {
  const client = useQueryClient();
  return useCallback(
    (workspaceId: string | null) => {
      const { activeWorkspaceId, setActiveWorkspace } = useUiStore.getState();
      if (activeWorkspaceId && activeWorkspaceId !== workspaceId) clearWorkspaceData(client, activeWorkspaceId);
      setActiveWorkspace(workspaceId);
    },
    [client],
  );
}
