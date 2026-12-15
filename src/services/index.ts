/**
 * Serviços do app (card #18): adaptadores de sessão, backend e arquivos + TanStack Query.
 * Importe daqui: `import { useWorkspaces, AppProviders } from '@/services'`.
 */
export { ConfigError, readAppConfig, type AppConfig, type BackendMode } from './config';
export { createServices, type AppServices, type CreateServicesOptions } from './create-services';
export { AppProviders, useServices, type AppProvidersProps } from './provider';
export type { BackendAdapter } from './backend/types';
export type { DownloadRequest, FileAdapter, PickedFile, PickFileOptions } from './files/types';
export type { FixtureData, FixtureMembershipRow, FixtureUser, FixtureWorkspaceRow } from './fixtures/types';
export type { Session, SessionAdapter } from './session/types';
export { clearAllData, clearWorkspaceData, createQueryClient, shouldRetry } from './query/query-client';
export { queryKeys } from './query/query-keys';
export { useCreateWorkspace, useSession, useSignOut, useSwitchWorkspace, useWorkspaces } from './query/hooks';
