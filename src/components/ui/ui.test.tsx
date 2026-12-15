// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { themes } from '@/theme';

import { Button, ListItem, Panel, SectionHeader, Select, StatusBadge, TextField } from './index';

// Os testes buscam os elementos como o leitor de tela os encontra (papel + nome acessível)
// e usam o teclado como um usuário real (Tab, Enter, espaço), via react-native-web.

afterEach(cleanup);

describe('Button', () => {
  it('é um botão com nome acessível e responde a clique e teclado', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<Button label="Salvar lançamento" onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Salvar lançamento' });
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(1);

    await user.click(button);
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it('desabilitado: avisa o leitor de tela e não dispara', async () => {
    // pointerEventsCheck: 0 força o clique mesmo com pointer-events: none (que o react-native-web aplica).
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onPress = vi.fn();
    render(<Button label="Excluir" variant="danger" onPress={onPress} disabled />);

    const button = screen.getByRole('button', { name: 'Excluir' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.click(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('carregando: marca aria-busy e bloqueia novos toques', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onPress = vi.fn();
    render(<Button label="Entrar" onPress={onPress} loading />);

    const button = screen.getByRole('button', { name: 'Entrar' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    await user.click(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('mostra o contorno de foco ao receber foco pelo teclado', async () => {
    const user = userEvent.setup();
    render(<Button label="Continuar" onPress={() => {}} />);

    await user.tab();
    const button = screen.getByRole('button', { name: 'Continuar' });
    expect(button.style.outlineWidth).toBe('2px');
  });
});

describe('TextField', () => {
  it('liga o rótulo ao campo e recebe digitação', async () => {
    const user = userEvent.setup();
    function Form() {
      const [email, setEmail] = useState('');
      return <TextField label="E-mail" value={email} onChangeText={setEmail} />;
    }
    render(<Form />);

    const input = screen.getByRole('textbox', { name: 'E-mail' });
    await user.type(input, 'usuario@exemplo.com');
    expect(input).toHaveValue('usuario@exemplo.com');
  });

  it('erro aparece em texto, marca o campo como inválido e fica ligado a ele', () => {
    render(<TextField label="Senha" value="" error="Informe a senha" secureTextEntry />);

    const message = screen.getByText('Erro: Informe a senha');
    const input = screen.getByLabelText('Senha');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
  });
});

describe('Select', () => {
  const options = [
    { value: 'familiar', label: 'Familiar' },
    { value: 'empresarial', label: 'Empresarial' },
  ] as const;

  it('abre pelo teclado, anuncia as opções como radio e marca a escolhida com ✓', async () => {
    const user = userEvent.setup();
    function Form() {
      const [kind, setKind] = useState<'familiar' | 'empresarial' | null>(null);
      return <Select label="Tipo" options={options} value={kind} onChange={setKind} />;
    }
    render(<Form />);

    const trigger = screen.getByRole('button', { name: 'Tipo: Selecionar' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.tab();
    await user.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('radio')).toHaveLength(2);

    await user.click(screen.getByRole('radio', { name: 'Empresarial' }));
    expect(screen.getByRole('button', { name: 'Tipo: Empresarial' })).toBeInTheDocument();
    expect(screen.queryByRole('radio')).toBeNull();

    // Espaço marca a opção focada (padrão de radio), como o Enter.
    await user.click(screen.getByRole('button', { name: 'Tipo: Empresarial' }));
    screen.getByRole('radio', { name: 'Familiar' }).focus();
    await user.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Tipo: Familiar' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tipo: Familiar' }));
    expect(screen.getByRole('radio', { name: 'Familiar' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Empresarial' })).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByText('✓')).toBeInTheDocument();
  });
});

describe('Select: teclado e erro', () => {
  const options = [
    { value: 'a', label: 'Banco A' },
    { value: 'b', label: 'Banco B' },
  ] as const;

  it('Esc fecha a lista e devolve o foco ao botão; escolher também devolve o foco', async () => {
    const user = userEvent.setup();
    function Form() {
      const [bank, setBank] = useState<'a' | 'b' | null>(null);
      return <Select label="Conta" options={options} value={bank} onChange={setBank} />;
    }
    render(<Form />);

    const trigger = screen.getByRole('button', { name: 'Conta: Selecionar' });
    await user.click(trigger);
    screen.getByRole('radio', { name: 'Banco A' }).focus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('radio')).toBeNull();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    // Esc logo depois de abrir, com o foco ainda no botão, também fecha.
    await user.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{Enter}');
    screen.getByRole('radio', { name: 'Banco B' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Conta: Banco B' })).toHaveFocus();
  });

  it('erro fica ligado ao botão (aria-invalid e aria-describedby), como no TextField', () => {
    render(<Select label="Conta" options={options} value={null} onChange={() => {}} error="Escolha uma conta" />);

    const trigger = screen.getByRole('button', { name: 'Conta: Selecionar' });
    const message = screen.getByText('Erro: Escolha uma conta');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger.getAttribute('aria-describedby')).toBe(message.id);
  });
});

describe('regiões vivas', () => {
  it('a área de mensagem do TextField já existe antes do erro, e o erro aparece dentro dela', () => {
    const { container, rerender } = render(<TextField label="Valor" value="" />);
    const region = container.querySelector('[aria-live="polite"]');
    expect(region).not.toBeNull();
    expect(region).toBeEmptyDOMElement();

    rerender(<TextField label="Valor" value="" error="Informe o valor" />);
    expect(container.querySelector('[aria-live="polite"]')).toBe(region);
    expect(region).toHaveTextContent('Erro: Informe o valor');
  });
});

describe('Panel, ListItem, SectionHeader e StatusBadge', () => {
  it('painel agrupa o conteúdo com o título como nome', () => {
    render(<Panel title="Saldo disponível" value="R$ 8.450,00" detail="4 contas" />);

    const group = screen.getByRole('group', { name: 'Saldo disponível' });
    expect(group).toHaveTextContent('R$ 8.450,00');
    expect(group).toHaveTextContent('4 contas');
  });

  it('linha clicável vira botão que anuncia nome, detalhe, status e valor', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(
      <ListItem
        title="Energia"
        detail="Vence 15/12"
        value="R$ 180,00"
        status={{ tone: 'warning', label: 'Pendente' }}
        onPress={onPress}
      />,
    );

    const row = screen.getByRole('button', { name: 'Energia, Vence 15/12, Pendente, R$ 180,00' });
    await user.tab();
    expect(row).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('linha sem ação não vira botão', () => {
    render(<ListItem title="Condomínio" value="R$ 480,00" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Condomínio')).toBeInTheDocument();
  });

  it('cabeçalho de seção é um título com nível', () => {
    render(<SectionHeader title="Apartamento" level={3} />);
    expect(screen.getByRole('heading', { name: 'Apartamento', level: 3 })).toBeInTheDocument();
  });

  it('status sempre tem texto; o símbolo fica oculto do leitor de tela', () => {
    render(<StatusBadge tone="error" label="Atrasado" />);
    expect(screen.getByText('Atrasado')).toBeInTheDocument();
    expect(screen.getByText('✕')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('alvos de toque e cores', () => {
  it('botão e linha clicável têm no mínimo 44px de altura', () => {
    render(
      <>
        <Button label="Ok" onPress={() => {}} />
        <ListItem title="Banco A" onPress={() => {}} />
      </>,
    );
    for (const element of screen.getAllByRole('button')) {
      expect(getComputedStyle(element).minHeight).toBe('44px');
    }
  });

  it('botão de perigo usa a cor de erro do tema', () => {
    render(<Button label="Excluir" variant="danger" onPress={() => {}} />);
    const button = screen.getByRole('button', { name: 'Excluir' });
    expect(button.style.backgroundColor).toBe(hexToCssRgb(themes.light.error));
  });
});

function hexToCssRgb(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}
