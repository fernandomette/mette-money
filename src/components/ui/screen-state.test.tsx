// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Text } from 'react-native';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  resolveScreenStatus,
  ScreenState,
  screenStateDefaults,
  ScreenStateGate,
  type ScreenStateKind,
  type ScreenStatus,
} from './index';

// Cada estado é buscado como o leitor de tela o encontra: pelo papel (status/alert) e pelo título.

afterEach(cleanup);

const allKinds = Object.keys(screenStateDefaults) as ScreenStateKind[];

describe('ScreenState', () => {
  it.each(allKinds)('%s: mostra título e texto padrão com o papel certo para o leitor de tela', (kind) => {
    const defaults = screenStateDefaults[kind];
    render(<ScreenState kind={kind} />);

    const region = screen.getByRole(defaults.role);
    expect(region).toHaveTextContent(defaults.title);
    expect(region).toHaveTextContent(defaults.message);
    expect(screen.getByRole('heading', { level: 2, name: defaults.title })).toBeInTheDocument();
  });

  it('erros, sem conexão, conflito e sem acesso interrompem o leitor de tela (alert)', () => {
    for (const kind of ['error', 'offline', 'conflict', 'forbidden'] as const) {
      render(<ScreenState kind={kind} />);
      expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
      cleanup();
    }
  });

  it('carregando: anuncia com calma e marca aria-busy', () => {
    render(<ScreenState kind="loading" />);
    const region = screen.getByRole('status');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toHaveAttribute('aria-busy', 'true');
  });

  it('aceita título e texto próprios da tela', () => {
    render(<ScreenState kind="empty" title="Nenhuma despesa em dezembro" message="Adicione a primeira." />);
    expect(screen.getByRole('heading', { name: 'Nenhuma despesa em dezembro' })).toBeInTheDocument();
    expect(screen.getByText('Adicione a primeira.')).toBeInTheDocument();
    expect(screen.queryByText(screenStateDefaults.empty.title)).not.toBeInTheDocument();
  });

  it('o símbolo é decorativo: o status nunca depende só de cor ou ícone', () => {
    render(<ScreenState kind="success" />);
    const icon = screen.getByText(screenStateDefaults.success.icon);
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('sem ações, não mostra botões', () => {
    render(<ScreenState kind="error" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('ações respondem a clique e teclado', async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    const back = vi.fn();
    render(
      <ScreenState
        kind="offline"
        action={{ label: 'Tentar de novo', onPress: retry }}
        secondaryAction={{ label: 'Voltar', onPress: back }}
      />,
    );

    // Teclado: Tab chega primeiro na ação principal, depois na de apoio.
    await user.tab();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(retry).toHaveBeenCalledTimes(1);

    await user.tab();
    expect(screen.getByRole('button', { name: 'Voltar' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(back).toHaveBeenCalledTimes(1);

    // Clique.
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(retry).toHaveBeenCalledTimes(2);
  });
});

describe('resolveScreenStatus', () => {
  const ready: ScreenStatus = { kind: 'ready' };

  it('mantém estados que não são "pronto"', () => {
    expect(resolveScreenStatus({ kind: 'error' }, 'amb-a', 'amb-a')).toEqual({ kind: 'error' });
  });

  it('pronto com dados do ambiente atual: mostra o conteúdo', () => {
    expect(resolveScreenStatus(ready, 'amb-a', 'amb-a')).toEqual(ready);
  });

  it('pronto com dados de outro ambiente, sem dados ou sem ambiente: carregando', () => {
    expect(resolveScreenStatus(ready, 'amb-b', 'amb-a')).toEqual({ kind: 'loading' });
    expect(resolveScreenStatus(ready, 'amb-a', undefined)).toEqual({ kind: 'loading' });
    expect(resolveScreenStatus(ready, null, null)).toEqual({ kind: 'loading' });
  });
});

describe('ScreenStateGate', () => {
  const content = <Text>Saldo disponível R$ 8.450,00</Text>;

  it('mostra o conteúdo quando os dados estão prontos e são do ambiente atual', () => {
    render(
      <ScreenStateGate status={{ kind: 'ready' }} workspaceId="amb-a" dataWorkspaceId="amb-a">
        {content}
      </ScreenStateGate>,
    );
    expect(screen.getByText('Saldo disponível R$ 8.450,00')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('ao trocar de ambiente, nunca mostra os dados do ambiente anterior', () => {
    const { rerender } = render(
      <ScreenStateGate status={{ kind: 'ready' }} workspaceId="amb-a" dataWorkspaceId="amb-a">
        {content}
      </ScreenStateGate>,
    );

    // Usuário trocou para o ambiente B; os dados em memória ainda são do A.
    rerender(
      <ScreenStateGate status={{ kind: 'ready' }} workspaceId="amb-b" dataWorkspaceId="amb-a">
        {content}
      </ScreenStateGate>,
    );
    expect(screen.queryByText('Saldo disponível R$ 8.450,00')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(screenStateDefaults.loading.title);
  });

  it('carregando: o conteúdo sai da tela mesmo que os dados antigos ainda existam', () => {
    render(
      <ScreenStateGate status={{ kind: 'loading' }} workspaceId="amb-a" dataWorkspaceId="amb-a">
        {content}
      </ScreenStateGate>,
    );
    expect(screen.queryByText('Saldo disponível R$ 8.450,00')).not.toBeInTheDocument();
  });

  it('repassa título e ação do estado', async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    render(
      <ScreenStateGate
        status={{ kind: 'error', title: 'Falha ao carregar o mês', action: { label: 'Tentar de novo', onPress: retry } }}
        workspaceId="amb-a">
        {content}
      </ScreenStateGate>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Falha ao carregar o mês');
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
