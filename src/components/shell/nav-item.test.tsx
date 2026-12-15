// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { workspaces, type FixtureWorkspace } from '@/fixtures';

import { NavItem } from './nav-item';
import { ShellProvider, useShell } from './shell-context';

afterEach(cleanup);

const workspace = workspaces[0] as FixtureWorkspace;
let shell: ReturnType<typeof useShell> | undefined;

// Guarda o contexto da casca para o teste conferir o pedido de foco (num efeito, fora da renderização).
function CaptureShell() {
  const value = useShell();
  useEffect(() => {
    shell = value;
  }, [value]);
  return null;
}

function renderInShell(children: ReactNode) {
  return render(
    <ShellProvider workspace={workspace}>
      <CaptureShell />
      {children}
    </ShellProvider>,
  );
}

describe('NavItem (item do menu principal)', () => {
  it('é um link com o endereço da aba', () => {
    renderInShell(<NavItem label="Cartões" variant="side" href="/w/ficticio-familiar/cards" isFocused={false} />);

    const link = screen.getByRole('link', { name: 'Cartões' });
    expect(link).toHaveAttribute('href', '/w/ficticio-familiar/cards');
    expect(link).not.toHaveAttribute('aria-current');
  });

  it('marca a aba ativa com aria-current="page" (não só pela cor)', () => {
    renderInShell(<NavItem label="Início" variant="bottom" href="/w/ficticio-familiar/home" isFocused />);

    expect(screen.getByRole('link', { name: 'Início' })).toHaveAttribute('aria-current', 'page');
  });

  it('ao trocar de aba pede foco no título da próxima tela', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    renderInShell(
      <NavItem label="Mensal" variant="side" href="/w/ficticio-familiar/monthly" isFocused={false} onPress={onPress} />,
    );

    await user.click(screen.getByRole('link', { name: 'Mensal' }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(shell?.consumeHeadingFocus()).toBe(true);
    // O pedido vale uma vez só.
    expect(shell?.consumeHeadingFocus()).toBe(false);
  });

  it('clicar na aba que já está ativa não move o foco', async () => {
    const user = userEvent.setup();
    renderInShell(
      <NavItem
        label="Início"
        variant="side"
        href="/w/ficticio-familiar/home"
        isFocused
        onPress={(event) => event.preventDefault()}
      />,
    );

    await user.click(screen.getByRole('link', { name: 'Início' }));

    expect(shell?.consumeHeadingFocus()).toBe(false);
  });
});
