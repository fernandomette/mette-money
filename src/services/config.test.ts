import { describe, expect, it } from 'vitest';

import { ConfigError, isPrivilegedKey, parseAppConfig } from './config';

// As chaves de teste são montadas em pedaços de propósito: escritas inteiras, elas teriam o
// formato de uma chave real e o `check-secrets` bloquearia o commit (é o comportamento certo).
const fakeSecretKey = ['sb', 'secret', 'x'.repeat(24)].join('_');
const fakeServiceRoleJwt = [
  btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' })),
  btoa(JSON.stringify({ role: ['service', 'role'].join('_') })),
  'assinatura-ficticia',
].join('.');
const fakeAnonJwt = [btoa('{"alg":"HS256"}'), btoa('{"role":"anon"}'), 'assinatura-ficticia'].join('.');
const publishable = 'chave-publica-ficticia';

describe('parseAppConfig', () => {
  it('sem variáveis, usa as fixtures (CI e E2E rodam sem .env)', () => {
    expect(parseAppConfig({})).toEqual({ backend: 'fixtures' });
    expect(parseAppConfig({ EXPO_PUBLIC_BACKEND: ' ' })).toEqual({ backend: 'fixtures' });
  });

  it('modo supabase lê URL e publishable key', () => {
    expect(
      parseAppConfig({
        EXPO_PUBLIC_BACKEND: 'supabase',
        EXPO_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
        EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishable,
      }),
    ).toEqual({ backend: 'supabase', supabase: { url: 'http://127.0.0.1:54321', publishableKey: publishable } });
  });

  it('recusa modo desconhecido e variáveis faltando', () => {
    expect(() => parseAppConfig({ EXPO_PUBLIC_BACKEND: 'producao' })).toThrow(ConfigError);
    expect(() => parseAppConfig({ EXPO_PUBLIC_BACKEND: 'supabase', EXPO_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321' })).toThrow(
      /PUBLISHABLE_KEY/,
    );
    expect(() => parseAppConfig({ EXPO_PUBLIC_BACKEND: 'supabase', EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishable })).toThrow(
      /URL/,
    );
  });

  it('exige https fora da máquina local', () => {
    expect(() =>
      parseAppConfig({
        EXPO_PUBLIC_BACKEND: 'supabase',
        EXPO_PUBLIC_SUPABASE_URL: 'http://api.exemplo.com',
        EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishable,
      }),
    ).toThrow(/https/);
  });

  it('recusa chave privilegiada sem repetir o valor na mensagem', () => {
    for (const key of [fakeSecretKey, fakeServiceRoleJwt]) {
      const run = () =>
        parseAppConfig({
          EXPO_PUBLIC_BACKEND: 'supabase',
          EXPO_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
          EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
        });
      expect(run).toThrow(/chave privilegiada/);
      try {
        run();
      } catch (error) {
        expect(String(error)).not.toContain(key);
      }
    }
  });
});

describe('isPrivilegedKey', () => {
  it('distingue chave pública de privilegiada', () => {
    expect(isPrivilegedKey(fakeSecretKey)).toBe(true);
    expect(isPrivilegedKey(fakeServiceRoleJwt)).toBe(true);
    expect(isPrivilegedKey(fakeAnonJwt)).toBe(false);
    expect(isPrivilegedKey(publishable)).toBe(false);
  });
});
