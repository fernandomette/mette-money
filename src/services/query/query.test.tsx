// @vitest-environment jsdom
import { QueryClient } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';

import { AppError } from '@/domain/errors';
import { useUiStore } from '@/state/ui-store';

import { ConfigError } from '../config';
import { createServices, type AppServices } from '../create-services';
import { AppProviders, useServices } from '../provider';
import { useCreateWorkspace, useSession, useSignOut, useSwitchWorkspace, useWorkspaces } from './hooks';
import { clearWorkspaceData, createQueryClient, shouldRetry } from './query-client';
import { queryKeys } from './query-keys';

function setup() {
  const services: AppServices = createServices({ config: { backend: 'fixtures' } });
  const client = createQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AppProviders services={services} queryClient={client}>
      {children}
    </AppProviders>
  );
  return { services, client, wrapper };
}

describe('política de tentativas', () => {
  it('repete uma vez só falhas passageiras', () => {
    expect(shouldRetry(0, new AppError('offline'))).toBe(true);
    expect(shouldRetry(1, new AppError('offline'))).toBe(false);
    expect(shouldRetry(0, new AppError('forbidden'))).toBe(false);
    expect(shouldRetry(0, new AppError('validation'))).toBe(false);
  });
});

describe('limpeza de cache por ambiente', () => {
  it('apaga só o ambiente indicado', () => {
    const client = new QueryClient();
    client.setQueryData([...queryKeys.workspace('a').all(), 'accounts'], ['conta fictícia A']);
    client.setQueryData([...queryKeys.workspace('b').all(), 'accounts'], ['conta fictícia B']);
    clearWorkspaceData(client, 'a');
    expect(client.getQueryData(['workspace', 'a', 'accounts'])).toBeUndefined();
    expect(client.getQueryData(['workspace', 'b', 'accounts'])).toEqual(['conta fictícia B']);
  });
});

describe('createServices', () => {
  it('modo supabase ainda não liga (Etapa 02)', () => {
    expect(() =>
      createServices({ config: { backend: 'supabase', supabase: { url: 'http://127.0.0.1:54321', publishableKey: 'x' } } }),
    ).toThrow(ConfigError);
  });

  it('useServices fora do provider avisa o erro', () => {
    expect(() => renderHook(() => useServices())).toThrow(/AppProviders/);
  });
});

describe('hooks de dados', () => {
  beforeEach(() => useUiStore.getState().reset());

  it('useSession e useWorkspaces trazem a pessoa fictícia e seus ambientes', async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => ({ session: useSession(), workspaces: useWorkspaces() }), { wrapper });
    await waitFor(() => expect(result.current.workspaces.isSuccess).toBe(true));
    expect(result.current.session.data?.email).toBe('pessoa@exemplo.com');
    expect(result.current.workspaces.data?.map((m) => m.workspace.id)).toEqual(['familia-demo', 'ficticio-outro-ambiente']);
  });

  it('useCreateWorkspace atualiza a lista', async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => ({ list: useWorkspaces(), create: useCreateWorkspace() }), { wrapper });
    await waitFor(() => expect(result.current.list.isSuccess).toBe(true));
    await act(() =>
      result.current.create.mutateAsync({ name: 'Viagem', type: 'pessoal', baseCurrency: 'EUR', timezone: 'Europe/Lisbon' }),
    );
    await waitFor(() => expect(result.current.list.data).toHaveLength(3));
  });

  it('useSignOut encerra a sessão, limpa o cache e o estado de interface', async () => {
    const { wrapper, client } = setup();
    useUiStore.getState().setActiveWorkspace('familia-demo');
    client.setQueryData([...queryKeys.workspace('familia-demo').all(), 'accounts'], ['conta fictícia']);

    const { result } = renderHook(() => ({ session: useSession(), signOut: useSignOut() }), { wrapper });
    await waitFor(() => expect(result.current.session.data).not.toBeUndefined());
    await act(() => result.current.signOut.mutateAsync());

    await waitFor(() => expect(result.current.session.data).toBeNull());
    expect(client.getQueryData(['workspace', 'familia-demo', 'accounts'])).toBeUndefined();
    expect(useUiStore.getState().activeWorkspaceId).toBeNull();
  });

  it('useSwitchWorkspace apaga os dados do ambiente anterior', () => {
    const { wrapper, client } = setup();
    client.setQueryData(['workspace', 'familia-demo', 'accounts'], ['conta fictícia']);
    const { result } = renderHook(() => useSwitchWorkspace(), { wrapper });
    act(() => result.current('familia-demo'));
    act(() => result.current('ficticio-outro-ambiente'));
    expect(useUiStore.getState().activeWorkspaceId).toBe('ficticio-outro-ambiente');
    expect(client.getQueryData(['workspace', 'familia-demo', 'accounts'])).toBeUndefined();
  });
});
