/**
 * Teste de CONTRATO do adaptador de sessão (card #18).
 *
 * Não é um arquivo de teste sozinho: é uma suíte reutilizável. Cada implementação de
 * `SessionAdapter` (fixtures hoje, Supabase na Etapa 02) chama `describeSessionContract` no seu
 * próprio `.test.ts` e precisa passar nas mesmas regras.
 */
import { describe, expect, it } from 'vitest';

import type { Session, SessionAdapter } from '../session/types';

export type SessionContractHarness = {
  /** Adaptador já com uma sessão aberta para `expected`. */
  adapter: SessionAdapter;
  expected: Session;
};

export function describeSessionContract(name: string, setup: () => Promise<SessionContractHarness>) {
  describe(`contrato SessionAdapter: ${name}`, () => {
    it('devolve a sessão aberta', async () => {
      const { adapter, expected } = await setup();
      expect(await adapter.getSession()).toEqual(expected);
    });

    it('a sessão não carrega token nem senha', async () => {
      const { adapter } = await setup();
      const session = await adapter.getSession();
      const keys = Object.keys(session ?? {}).map((k) => k.toLowerCase());
      for (const forbidden of ['token', 'access', 'refresh', 'password', 'senha', 'jwt']) {
        expect(keys.some((k) => k.includes(forbidden))).toBe(false);
      }
    });

    it('signOut encerra a sessão e avisa quem está ouvindo', async () => {
      const { adapter } = await setup();
      const seen: (Session | null)[] = [];
      const stop = adapter.onChange((s) => seen.push(s));
      await adapter.signOut();
      expect(await adapter.getSession()).toBeNull();
      expect(seen).toContain(null);
      stop();
    });

    it('depois de cancelar, o ouvinte não é mais chamado', async () => {
      const { adapter } = await setup();
      let calls = 0;
      const stop = adapter.onChange(() => {
        calls += 1;
      });
      stop();
      await adapter.signOut();
      expect(calls).toBe(0);
    });
  });
}
