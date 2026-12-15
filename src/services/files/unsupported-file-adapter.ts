/**
 * Arquivos no app NATIVO: ainda não implementado (app nativo é fase futura, spec seção 13).
 * Quando chegar a vez, entram `expo-file-system`, `expo-sharing` e `expo-document-picker` aqui,
 * sem mudar as telas (elas checam `supported`).
 */
import { AppError } from '@/domain/errors';

import type { FileAdapter } from './types';

const unavailable = () => new AppError('unexpected', 'Arquivos ainda não estão disponíveis neste aparelho.');

export function createUnsupportedFileAdapter(): FileAdapter {
  return {
    supported: false,
    async download() {
      throw unavailable();
    },
    async pickFile() {
      throw unavailable();
    },
  };
}
