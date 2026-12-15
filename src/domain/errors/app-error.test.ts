import { describe, expect, it } from 'vitest';

import {
  AppError,
  appErrorKindFromHttpStatus,
  isRetryable,
  screenKindForError,
  toAppError,
} from './index';

describe('AppError', () => {
  it('traz mensagem padrão em português para cada tipo', () => {
    expect(new AppError('offline').message).toMatch(/Sem conexão/);
    expect(new AppError('conflict', 'Outra mensagem').message).toBe('Outra mensagem');
  });

  it('converte os status HTTP da spec (seção 8)', () => {
    expect(appErrorKindFromHttpStatus(401)).toBe('unauthenticated');
    expect(appErrorKindFromHttpStatus(403)).toBe('forbidden');
    expect(appErrorKindFromHttpStatus(404)).toBe('not-found');
    expect(appErrorKindFromHttpStatus(409)).toBe('conflict');
    expect(appErrorKindFromHttpStatus(422)).toBe('validation');
    expect(appErrorKindFromHttpStatus(500)).toBe('unexpected');
  });

  it('esconde a causa de erros desconhecidos', () => {
    const error = toAppError(new Error('relation "secret_table" does not exist'));
    expect(error.kind).toBe('unexpected');
    expect(error.message).not.toMatch(/secret_table/);
  });

  it('só repete automaticamente falhas passageiras', () => {
    expect(isRetryable(new AppError('offline'))).toBe(true);
    expect(isRetryable(new Error('qualquer'))).toBe(true);
    for (const kind of ['unauthenticated', 'forbidden', 'not-found', 'conflict', 'validation'] as const) {
      expect(isRetryable(new AppError(kind))).toBe(false);
    }
  });

  it('mapeia para os estados de tela do card #13', () => {
    expect(screenKindForError(new AppError('not-found'))).toBe('forbidden');
    expect(screenKindForError(new AppError('unauthenticated'))).toBe('forbidden');
    expect(screenKindForError(new AppError('conflict'))).toBe('conflict');
    expect(screenKindForError(new AppError('offline'))).toBe('offline');
    expect(screenKindForError(new AppError('validation'))).toBe('error');
    expect(screenKindForError('texto solto')).toBe('error');
  });
});
