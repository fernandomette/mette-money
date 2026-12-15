/**
 * DADOS FICTÍCIOS — conjunto mínimo para o app abrir na Etapa 01 (card #18).
 *
 * Nenhuma pessoa, e-mail ou valor real. O card #19 traz o conjunto completo (contas, cartões,
 * categorias) e o entrega ao `createServices` pela raiz do app. Ids com prefixo `ficticio-`,
 * exceto `familia-demo`, combinado com a navegação do card #16 (`/w/familia-demo/home`).
 */
import type { FixtureData, FixtureUser } from './types';

export const fixtureUser: FixtureUser = {
  id: 'ficticio-usuario-1',
  email: 'pessoa@exemplo.com',
  displayName: 'Pessoa Fictícia',
  status: 'active',
  deviceVerified: true,
  canCreateWorkspace: true,
};

export const defaultFixtureData: FixtureData = {
  users: [fixtureUser],
  workspaces: [
    {
      id: 'familia-demo',
      name: 'Financeiro familiar',
      type: 'familiar',
      base_currency: 'BRL',
      timezone: 'America/Sao_Paulo',
      status: 'active',
    },
    {
      id: 'ficticio-outro-ambiente',
      name: 'Outro ambiente',
      type: 'pessoal',
      base_currency: 'BRL',
      timezone: 'America/Sao_Paulo',
      status: 'active',
    },
  ],
  memberships: [
    { user_id: fixtureUser.id, workspace_id: 'familia-demo', role: 'owner', status: 'active' },
    { user_id: fixtureUser.id, workspace_id: 'ficticio-outro-ambiente', role: 'member', status: 'active' },
  ],
};
