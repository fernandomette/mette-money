/**
 * Sessão FICTÍCIA em memória (Etapa 01: sem login real).
 *
 * Nada é salvo no navegador: recarregar a página volta para a sessão inicial. `signInAs` existe
 * só aqui (não faz parte do contrato) para telas de demonstração e testes trocarem de pessoa.
 */
import type { FixtureUser } from '../fixtures/types';
import type { Session, SessionAdapter, SessionListener } from './types';

/** Sessão de uma pessoa fictícia. */
export function sessionForFixtureUser(user: FixtureUser): Session {
  return {
    userId: user.id,
    email: user.email,
    displayName: user.displayName,
    userStatus: user.status,
    deviceVerified: user.deviceVerified,
  };
}

export interface FixtureSessionAdapter extends SessionAdapter {
  signInAs(session: Session | null): Promise<void>;
}

export function createFixtureSession(initial: Session | null): FixtureSessionAdapter {
  let current = initial;
  const listeners = new Set<SessionListener>();

  function emit() {
    for (const listener of listeners) listener(current);
  }

  return {
    async getSession() {
      return current;
    },
    async signOut() {
      current = null;
      emit();
    },
    async signInAs(session) {
      current = session;
      emit();
    },
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
