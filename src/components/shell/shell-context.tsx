import { createContext, use, useMemo, useRef, type ReactNode } from 'react';

import type { FixtureWorkspace } from '@/fixtures';

type ShellValue = {
  workspace: FixtureWorkspace;
  /** O menu chama ao trocar de aba: a próxima tela que aparecer leva o foco para o seu título. */
  requestHeadingFocus: () => void;
  /** A tela chama ao aparecer: devolve true (uma vez) se deve focar o título. */
  consumeHeadingFocus: () => boolean;
  /** A tela visível registra como focar o seu título (usado pelo link "Pular para o conteúdo"). */
  setHeadingFocuser: (focus: (() => void) | null) => void;
  focusHeading: () => void;
};

const ShellContext = createContext<ShellValue | null>(null);

/**
 * Estado compartilhado da casca do app (cabeçalho + menu + tela). Hoje só guarda o ambiente
 * ativo e o "pedido de foco": ao trocar de aba pelo menu, o foco do teclado/leitor de tela vai
 * para o título da tela nova, que é anunciado (WCAG 2.4.3, ordem de foco).
 */
export function ShellProvider({ workspace, children }: { workspace: FixtureWorkspace; children: ReactNode }) {
  const pending = useRef(false);
  const focuser = useRef<(() => void) | null>(null);

  const value = useMemo<ShellValue>(
    () => ({
      workspace,
      requestHeadingFocus: () => {
        pending.current = true;
      },
      consumeHeadingFocus: () => {
        const result = pending.current;
        pending.current = false;
        return result;
      },
      setHeadingFocuser: (focus) => {
        focuser.current = focus;
      },
      focusHeading: () => focuser.current?.(),
    }),
    [workspace],
  );

  return <ShellContext value={value}>{children}</ShellContext>;
}

export function useShell(): ShellValue {
  const value = use(ShellContext);
  if (!value) throw new Error('useShell precisa estar dentro de <ShellProvider> (layout de /w/[workspaceId]).');
  return value;
}
