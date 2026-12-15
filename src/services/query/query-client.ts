/**
 * Configuração do TanStack Query (card #18): cache dos dados remotos.
 *
 * O TanStack Query guarda as respostas da API em memória, sabe quando buscar de novo e mostra
 * loading/erro por tela. Nada vai para o armazenamento do navegador (sem "persister").
 */
import { QueryClient } from '@tanstack/react-query';

import { isRetryable } from '@/domain/errors';

import { queryKeys } from './query-keys';

/** Tentativas automáticas extras para falhas passageiras (rede). 401/403/409/422 nunca repetem. */
export const MAX_RETRIES = 1;

export function shouldRetry(failureCount: number, error: unknown): boolean {
  return failureCount < MAX_RETRIES && isRetryable(error);
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        // 30 s "frescos": trocar de aba não dispara nova busca a cada clique.
        staleTime: 30_000,
        // Dados sem tela usando saem da memória em 5 min.
        gcTime: 5 * 60_000,
      },
      mutations: {
        // Escrita nunca repete sozinha: a repetição segura usa idempotency key (spec seção 8).
        retry: false,
      },
    },
  });
}

/** Apaga do cache tudo de um ambiente (ao trocar de ambiente). */
export function clearWorkspaceData(client: QueryClient, workspaceId: string): void {
  client.removeQueries({ queryKey: queryKeys.workspace(workspaceId).all() });
}

/** Apaga todo o cache (ao sair da conta). */
export function clearAllData(client: QueryClient): void {
  client.cancelQueries().catch(() => undefined);
  client.clear();
}
