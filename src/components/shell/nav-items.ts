/**
 * As cinco abas do app (spec seção 11), na ordem do menu. `name` é o arquivo da rota em
 * `src/app/w/[workspaceId]/` e o pedaço final da URL (`/w/:id/home`).
 */
export const navItems = [
  { name: 'home', label: 'Início' },
  { name: 'monthly', label: 'Mensal' },
  { name: 'new', label: 'Lançar' },
  { name: 'cards', label: 'Cartões' },
  { name: 'accounts', label: 'Contas' },
] as const;

export type NavItemName = (typeof navItems)[number]['name'];
