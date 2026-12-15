/**
 * Monta os adaptadores do app conforme a configuração (card #18).
 *
 * Etapa 01: sempre fixtures (dados fictícios em memória). O card #19 passa o conjunto completo
 * de fixtures por `fixtureData` a partir da raiz do app. Na Etapa 02, o modo `supabase` liga os
 * adaptadores reais aqui, sem mudar as telas.
 */
import { readAppConfig, ConfigError, type AppConfig } from './config';
import { createFixtureBackend } from './backend/fixture-backend';
import type { BackendAdapter } from './backend/types';
import { createPlatformFileAdapter } from './files/files';
import type { FileAdapter } from './files/types';
import { defaultFixtureData } from './fixtures/default-data';
import type { FixtureData } from './fixtures/types';
import { createFixtureSession, sessionForFixtureUser } from './session/fixture-session';
import type { SessionAdapter } from './session/types';

export type AppServices = {
  readonly session: SessionAdapter;
  readonly backend: BackendAdapter;
  readonly files: FileAdapter;
};

export type CreateServicesOptions = {
  readonly config?: AppConfig;
  /** Dados fictícios. Padrão: o conjunto mínimo do card #18. */
  readonly fixtureData?: FixtureData;
};

export function createServices({
  config = readAppConfig(),
  fixtureData = defaultFixtureData,
}: CreateServicesOptions = {}): AppServices {
  if (config.backend === 'supabase') {
    throw new ConfigError(
      'O backend Supabase será ligado na Etapa 02 (login real). Por enquanto use EXPO_PUBLIC_BACKEND=fixtures.',
    );
  }

  // Etapa 01 não tem login real: a primeira pessoa fictícia já entra logada.
  const [firstUser] = fixtureData.users;
  const session = createFixtureSession(firstUser ? sessionForFixtureUser(firstUser) : null);
  return {
    session,
    backend: createFixtureBackend({ data: fixtureData, session }),
    files: createPlatformFileAdapter(),
  };
}
