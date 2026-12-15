import type { ReactNode } from 'react';

import { ScreenState, type ScreenStateAction, type ScreenStateKind } from './screen-state';

/**
 * Situação dos dados de uma tela: `ready` mostra o conteúdo; qualquer outro valor mostra o
 * estado padronizado (com título, texto e ações opcionais).
 */
export type ScreenStatus =
  | { kind: 'ready' }
  | {
      kind: ScreenStateKind;
      title?: string;
      message?: string;
      action?: ScreenStateAction;
      secondaryAction?: ScreenStateAction;
    };

export type ScreenStateGateProps = {
  status: ScreenStatus;
  /** Ambiente que o usuário está vendo agora. */
  workspaceId: string | null;
  /** Ambiente a que os dados carregados pertencem (null/undefined = ainda sem dados). */
  dataWorkspaceId?: string | null;
  /** Conteúdo da tela. Só é montado quando os dados estão prontos E são do ambiente atual. */
  children: ReactNode;
  testID?: string;
};

/**
 * Decide o que a tela mostra. Regra da spec (seção 10): nunca exibir dados de ambiente anterior
 * durante o carregamento. Se os dados prontos forem de outro ambiente (ou ainda não houver
 * ambiente), a tela mostra "carregando" em vez deles.
 */
export function resolveScreenStatus(
  status: ScreenStatus,
  workspaceId: string | null,
  dataWorkspaceId: string | null | undefined,
): ScreenStatus {
  if (status.kind !== 'ready') return status;
  if (workspaceId === null || dataWorkspaceId !== workspaceId) return { kind: 'loading' };
  return status;
}

/**
 * Envolve o conteúdo de uma tela e mostra o estado padronizado no lugar dele quando os dados não
 * estão prontos. O conteúdo é desmontado (não só escondido): dados de outro ambiente não ficam na
 * tela nem na árvore de acessibilidade.
 */
export function ScreenStateGate({
  status,
  workspaceId,
  dataWorkspaceId,
  children,
  testID,
}: ScreenStateGateProps) {
  const resolved = resolveScreenStatus(status, workspaceId, dataWorkspaceId);

  if (resolved.kind === 'ready') return <>{children}</>;

  return (
    <ScreenState
      kind={resolved.kind}
      title={resolved.title}
      message={resolved.message}
      action={resolved.action}
      secondaryAction={resolved.secondaryAction}
      testID={testID}
    />
  );
}
