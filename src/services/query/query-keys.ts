/**
 * Chaves do cache do TanStack Query (card #18).
 *
 * Toda chave de dado de um ambiente começa com `['workspace', id]`. Assim dá para apagar de uma
 * vez tudo de um ambiente ao trocar de ambiente, e tudo ao sair (spec seção 2: "limpar cache ao
 * trocar ambiente/sair"). Os próximos cards acrescentam chaves aqui, ex.:
 * `queryKeys.workspace(id).accounts()` → ['workspace', id, 'accounts'].
 */
export const queryKeys = {
  session: () => ['session'] as const,
  /** Vínculos do usuário: a chave inclui o usuário, para nunca misturar pessoas. */
  memberships: (userId: string) => ['user', userId, 'memberships'] as const,
  workspace: (workspaceId: string) => {
    const root = ['workspace', workspaceId] as const;
    return {
      all: () => root,
    };
  },
};
