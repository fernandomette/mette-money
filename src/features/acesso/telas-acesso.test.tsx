// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { InviteScreen } from './invite-screen';
import { LoginScreen } from './login-screen';
import { RecoverScreen } from './recover-screen';
import { VerifyScreen } from './verify-screen';

// O Expo Router não roda fora do app: trocamos navegação, parâmetros e Link por versões simples.
const navegacao = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  params: {} as Record<string, string>,
}));

vi.mock('expo-router', () => ({
  router: { push: navegacao.push, replace: navegacao.replace },
  useLocalSearchParams: () => navegacao.params,
  Link: ({ href, children }: { href: string; children: ReactNode }) => createElement('a', { href }, children),
}));

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

beforeEach(() => {
  navegacao.push.mockReset();
  navegacao.replace.mockReset();
  navegacao.params = {};
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const botao = (nome: string) => screen.getByRole('button', { name: nome });
const campo = (nome: string) => screen.getByLabelText(nome);
const digitar = (nome: string, texto: string) => fireEvent.change(campo(nome), { target: { value: texto } });

describe('/login', () => {
  it('tem título, campos e os links de recuperação e convite', () => {
    render(<LoginScreen />);
    expect(screen.getByRole('heading', { level: 1, name: 'Entrar' })).toBeTruthy();
    expect(campo('E-mail')).toBeTruthy();
    expect(campo('Senha')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Esqueci minha senha' }).getAttribute('href')).toBe('/recover');
    expect(screen.getByRole('link', { name: 'Tenho um convite' }).getAttribute('href')).toBe('/invite');
  });

  it('envio vazio mostra o resumo de erros e não navega', () => {
    render(<LoginScreen />);
    fireEvent.click(botao('Entrar'));
    expect(screen.getByRole('alert').textContent).toContain('Corrija 2 campos');
    expect(navegacao.push).not.toHaveBeenCalled();
  });

  it('e-mail válido segue para a verificação de dispositivo', () => {
    render(<LoginScreen />);
    digitar('E-mail', 'pessoa@exemplo.com');
    digitar('Senha', 'qualquer');
    fireEvent.click(botao('Entrar'));
    expect(navegacao.push).toHaveBeenCalledWith('/verify');
  });

  it('usuário inativo vê o aviso de contato com a administração', () => {
    render(<LoginScreen />);
    digitar('E-mail', 'INATIVO@exemplo.com');
    digitar('Senha', 'qualquer');
    fireEvent.click(botao('Entrar'));
    expect(screen.getByRole('alert').textContent).toContain('Acesso temporariamente bloqueado');
    expect(navegacao.push).not.toHaveBeenCalled();
  });

  it('credenciais inválidas não dizem se o erro é do e-mail ou da senha', () => {
    render(<LoginScreen />);
    digitar('E-mail', 'invalido@exemplo.com');
    digitar('Senha', 'qualquer');
    fireEvent.click(botao('Entrar'));
    expect(screen.getByRole('alert').textContent).toContain('E-mail ou senha incorretos');
  });

  it.each([
    ['sessao-expirada', 'Sua sessão expirou'],
    ['senha-redefinida', 'Senha redefinida'],
    ['inativo', 'Acesso temporariamente bloqueado'],
  ])('?estado=%s mostra "%s"', (estado, texto) => {
    navegacao.params = { estado };
    render(<LoginScreen />);
    expect(screen.getByText(texto, { exact: false })).toBeTruthy();
  });
});

describe('/recover', () => {
  it('pedido de link dá a mesma resposta para qualquer e-mail', () => {
    render(<RecoverScreen />);
    digitar('E-mail', 'alguem@exemplo.com');
    fireEvent.click(botao('Enviar link'));
    expect(screen.getByRole('status').textContent).toContain('Se houver uma conta com esse e-mail');
  });

  it.each([
    ['expirado', 'Link expirado'],
    ['invalido', 'Link inválido'],
  ])('link %s pede um novo link e volta ao formulário', (estado, titulo) => {
    navegacao.params = { estado };
    render(<RecoverScreen />);
    expect(screen.getByText(titulo, { exact: false })).toBeTruthy();
    fireEvent.click(botao('Pedir novo link'));
    expect(campo('E-mail')).toBeTruthy();
  });

  it('senha nova válida volta ao login com aviso de senha redefinida', () => {
    navegacao.params = { estado: 'nova-senha' };
    render(<RecoverScreen />);
    digitar('Senha nova', 'senha-longa');
    digitar('Repita a senha nova', 'senha-longa');
    fireEvent.click(botao('Salvar senha nova'));
    expect(navegacao.replace).toHaveBeenCalledWith({ pathname: '/login', params: { estado: 'senha-redefinida' } });
  });
});

describe('/invite', () => {
  it('mostra o convite fictício e segue para a verificação ao aceitar', () => {
    render(<InviteScreen />);
    expect(screen.getByText('Financeiro familiar')).toBeTruthy();
    digitar('Senha', 'senha-longa');
    digitar('Repita a senha', 'senha-longa');
    fireEvent.click(botao('Aceitar convite'));
    expect(navegacao.push).toHaveBeenCalledWith('/verify');
  });

  it('senhas diferentes marcam o campo de confirmação', () => {
    render(<InviteScreen />);
    digitar('Senha', 'senha-longa');
    digitar('Repita a senha', 'outra-senha');
    fireEvent.click(botao('Aceitar convite'));
    expect(campo('Repita a senha').getAttribute('aria-invalid')).toBe('true');
    expect(navegacao.push).not.toHaveBeenCalled();
  });

  it.each([
    ['expirado', 'Convite expirado'],
    ['invalido', 'Convite inválido'],
  ])('convite %s não mostra o formulário', (estado, titulo) => {
    navegacao.params = { estado };
    render(<InviteScreen />);
    expect(screen.getByText(titulo, { exact: false })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Aceitar convite' })).toBeNull();
  });
});

describe('/verify', () => {
  it('código válido leva à escolha de ambiente', () => {
    render(<VerifyScreen />);
    digitar('Código de segurança', '123456');
    fireEvent.click(botao('Validar acesso'));
    expect(navegacao.replace).toHaveBeenCalledWith('/workspaces');
  });

  it.each([
    ['000000', 'Código incorreto'],
    ['111111', 'Código expirado'],
  ])('código fictício %s mostra "%s"', (codigo, titulo) => {
    render(<VerifyScreen />);
    digitar('Código de segurança', codigo);
    fireEvent.click(botao('Validar acesso'));
    expect(screen.getByText(titulo, { exact: false })).toBeTruthy();
    expect(navegacao.replace).not.toHaveBeenCalled();
  });

  it('reenviar confirma o envio e bloqueia o botão até a espera acabar', () => {
    vi.useFakeTimers();
    render(<VerifyScreen />);
    fireEvent.click(botao('Reenviar código'));
    expect(screen.getByRole('status').textContent).toContain('Código reenviado');
    expect(botao('Reenviar código').getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByText('Você pode pedir outro código em 30 s.')).toBeTruthy();

    for (let segundo = 0; segundo < 30; segundo++) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }
    expect(botao('Reenviar código').getAttribute('aria-disabled')).not.toBe('true');
    expect(screen.queryByText(/Você pode pedir outro código/)).toBeNull();
  });
});
