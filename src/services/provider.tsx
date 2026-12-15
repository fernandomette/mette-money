/**
 * Providers do app (card #18): entrega os adaptadores e o cache do TanStack Query a todas as
 * telas. Fica no `src/app/_layout.tsx` raiz.
 *
 * Telas usam `useServices()` (raramente) ou, de preferência, os hooks de `./query/hooks`.
 */
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { createContext, useContext, useState, type ReactNode } from 'react';

import { createServices, type AppServices } from './create-services';
import { createQueryClient } from './query/query-client';

const ServicesContext = createContext<AppServices | null>(null);

export function useServices(): AppServices {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices precisa estar dentro de <AppProviders>.');
  return services;
}

export type AppProvidersProps = {
  children: ReactNode;
  /** Para testes: adaptadores prontos. Padrão: `createServices()` pela configuração. */
  services?: AppServices;
  /** Para testes: cache próprio. Padrão: `createQueryClient()`. */
  queryClient?: QueryClient;
};

export function AppProviders({ children, services, queryClient }: AppProvidersProps) {
  // `useState` com função: cria uma vez só, no primeiro render, e mantém entre renders.
  const [client] = useState(() => queryClient ?? createQueryClient());
  const [appServices] = useState(() => services ?? createServices());
  return (
    <QueryClientProvider client={client}>
      <ServicesContext.Provider value={appServices}>{children}</ServicesContext.Provider>
    </QueryClientProvider>
  );
}
