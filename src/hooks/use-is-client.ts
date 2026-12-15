import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * `false` no HTML gerado pelo servidor (web) e na primeira renderização do navegador (hidratação);
 * `true` logo depois. Use para só desenhar o que depende do tamanho da tela quando ele já é
 * conhecido: o servidor não sabe a largura da janela, e um layout diferente do HTML do servidor
 * quebra a hidratação do React (erro #418). No celular nativo é sempre `true`.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
