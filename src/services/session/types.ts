/**
 * Contrato do adaptador de sessão (card #18).
 *
 * As telas falam só com esta interface. Hoje a implementação usa fixtures (em memória); na
 * Etapa 02 entra a implementação com o Supabase Auth, sem mudar as telas.
 *
 * Segurança (spec seção 3): a `Session` NÃO tem token. O token de acesso fica preso dentro do
 * adaptador (e do cliente Supabase) e nunca chega à tela, à URL, ao cache do TanStack Query, ao
 * Zustand nem a logs.
 */
import type { AccessStatus } from '@/domain/workspace';

export type Session = {
  readonly userId: string;
  readonly email: string;
  readonly displayName: string;
  /** Status global do usuário: inativo bloqueia todos os ambientes. */
  readonly userStatus: AccessStatus;
  /** Este navegador já foi aprovado pelo código de e-mail (fluxo 4 da spec). */
  readonly deviceVerified: boolean;
};

export type SessionListener = (session: Session | null) => void;

export interface SessionAdapter {
  /** Sessão atual, ou `null` se ninguém entrou. */
  getSession(): Promise<Session | null>;
  /** Encerra a sessão. Quem chama também limpa o cache (ver `useSignOut`). */
  signOut(): Promise<void>;
  /** Avisa a cada mudança de sessão. Devolve a função que cancela o aviso. */
  onChange(listener: SessionListener): () => void;
}
