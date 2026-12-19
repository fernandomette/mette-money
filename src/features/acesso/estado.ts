/**
 * Estado visual pedido pela URL (`?estado=expirado`), para revisar e testar cada estado direto.
 * Etapa 01 apenas: é só um seletor de tela, não carrega token nem segredo.
 */
import { useLocalSearchParams } from 'expo-router';

import { lerEstado } from './ler-estado';

export function useEstadoDaUrl<T extends string>(permitidos: readonly T[]): T | undefined {
  const params = useLocalSearchParams<{ estado?: string | string[] }>();
  return lerEstado(params.estado, permitidos);
}
