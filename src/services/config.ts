/**
 * Configuração do app lida das variáveis de ambiente (card #18).
 *
 * Este é o ÚNICO arquivo de `src/` que pode ler `process.env` (o ESLint barra nos outros).
 *
 * Como o Expo trata variáveis: só as que começam com `EXPO_PUBLIC_` entram no app, e elas são
 * copiadas para dentro do JavaScript no build, ou seja, ficam PÚBLICAS no navegador. O Expo só
 * faz essa cópia quando o código escreve `process.env.EXPO_PUBLIC_NOME` por extenso; por isso
 * cada variável é lida pelo nome abaixo (nada de `process.env[nome]`).
 *
 * Proteção extra (spec seções 2 e 3): mesmo que alguém cole por engano a secret key ou a antiga
 * service_role do Supabase no `.env`, `parseAppConfig` recusa e o app não sobe com ela.
 */
import { z } from 'zod';

export type BackendMode = 'fixtures' | 'supabase';

export type SupabasePublicConfig = {
  readonly url: string;
  readonly publishableKey: string;
};

export type AppConfig =
  | { readonly backend: 'fixtures' }
  | { readonly backend: 'supabase'; readonly supabase: SupabasePublicConfig };

export type RawEnv = {
  EXPO_PUBLIC_BACKEND?: string;
  EXPO_PUBLIC_SUPABASE_URL?: string;
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
};

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);

/** Lê o "payload" de um JWT sem validar assinatura (só para descobrir o papel da chave). */
function jwtRole(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload: unknown = JSON.parse(atob(base64));
    if (payload && typeof payload === 'object' && 'role' in payload && typeof payload.role === 'string') {
      return payload.role;
    }
  } catch {
    // Não é JWT legível: não é a service_role antiga.
  }
  return null;
}

/**
 * A chave pode ir para o navegador? Recusa a secret key nova (`sb_secret_...`) e a service_role
 * antiga (JWT com `role: service_role`), que ignoram as regras de RLS e dão acesso total ao banco.
 */
export function isPrivilegedKey(key: string): boolean {
  const trimmed = key.trim();
  return trimmed.startsWith('sb_secret_') || jwtRole(trimmed) === 'service_role';
}

const urlSchema = z
  .url({ message: 'EXPO_PUBLIC_SUPABASE_URL não é uma URL válida.' })
  .refine(
    (value) => {
      const { protocol, hostname } = new URL(value);
      // Spec seção 2: HTTPS obrigatório. HTTP só para a API local da fase atual.
      return protocol === 'https:' || (protocol === 'http:' && LOCAL_HOSTS.has(hostname));
    },
    { message: 'EXPO_PUBLIC_SUPABASE_URL precisa usar https (http só em 127.0.0.1/localhost).' },
  );

export function parseAppConfig(env: RawEnv): AppConfig {
  const backend = (env.EXPO_PUBLIC_BACKEND ?? '').trim() || 'fixtures';

  if (backend === 'fixtures') return { backend: 'fixtures' };
  if (backend !== 'supabase') {
    throw new ConfigError('EXPO_PUBLIC_BACKEND deve ser "fixtures" ou "supabase".');
  }

  const url = urlSchema.safeParse((env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim());
  if (!url.success) throw new ConfigError(url.error.issues[0]?.message ?? 'URL inválida.');

  const publishableKey = (env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim();
  if (!publishableKey) throw new ConfigError('Preencha EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY no .env.');
  if (isPrivilegedKey(publishableKey)) {
    // A mensagem nunca repete o valor da chave.
    throw new ConfigError(
      'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY contém uma chave privilegiada (secret/service_role). ' +
        'Use somente a publishable key e troque a chave secreta se ela foi exposta.',
    );
  }

  return { backend: 'supabase', supabase: { url: url.data, publishableKey } };
}

/** Configuração do app em execução. */
export function readAppConfig(): AppConfig {
  return parseAppConfig({
    EXPO_PUBLIC_BACKEND: process.env.EXPO_PUBLIC_BACKEND,
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}
