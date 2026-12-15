/**
 * Erros do app em linguagem de domínio (card #18).
 *
 * Os adaptadores (backend, sessão, arquivos) traduzem qualquer falha técnica (status HTTP,
 * exceção de rede, resposta fora do formato) para um `AppError`. As telas só conhecem estes
 * tipos, nunca o erro cru do Supabase ou do navegador, e a mensagem nunca carrega detalhes
 * internos (SQL, token, stack). Regra pura: sem React, sem Supabase.
 */

export type AppErrorKind =
  /** Sem sessão ou sessão expirada (HTTP 401). */
  | 'unauthenticated'
  /** Sessão válida, mas sem permissão para o recurso (HTTP 403). */
  | 'forbidden'
  /** Recurso inexistente (HTTP 404). Na tela vira "sem acesso", para não revelar o que existe. */
  | 'not-found'
  /** Versão desatualizada: outra pessoa alterou antes (HTTP 409, spec seção 8). */
  | 'conflict'
  /** Dados recusados pela validação (HTTP 422) ou resposta fora do formato esperado (Zod). */
  | 'validation'
  /** Sem conexão com a API. */
  | 'offline'
  /** Qualquer outra falha. */
  | 'unexpected';

const defaultMessages: Record<AppErrorKind, string> = {
  unauthenticated: 'Sua sessão terminou. Entre novamente.',
  forbidden: 'Você não tem acesso a este conteúdo.',
  'not-found': 'Você não tem acesso a este conteúdo.',
  conflict: 'Estes dados foram alterados por outra pessoa. Revise antes de salvar.',
  validation: 'Alguns dados não estão no formato esperado.',
  offline: 'Sem conexão. Verifique a internet e tente de novo.',
  unexpected: 'Algo deu errado. Tente de novo.',
};

export class AppError extends Error {
  readonly kind: AppErrorKind;

  constructor(kind: AppErrorKind, message: string = defaultMessages[kind]) {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

/** Converte um status HTTP da API (spec seção 8) no tipo de erro do domínio. */
export function appErrorKindFromHttpStatus(status: number): AppErrorKind {
  if (status === 401) return 'unauthenticated';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not-found';
  if (status === 409) return 'conflict';
  if (status === 422 || status === 400) return 'validation';
  return 'unexpected';
}

/** Qualquer falha vira `AppError`; o que não for conhecido vira `unexpected` sem expor a causa. */
export function toAppError(error: unknown): AppError {
  return isAppError(error) ? error : new AppError('unexpected');
}

/**
 * Vale a pena tentar de novo automaticamente? Só falhas passageiras (rede, erro inesperado).
 * Repetir 401/403/404/409/422 não muda a resposta e pode mascarar um problema de permissão.
 */
export function isRetryable(error: unknown): boolean {
  const kind = toAppError(error).kind;
  return kind === 'offline' || kind === 'unexpected';
}

/** Estado de tela (card #13, `ScreenState`) que representa cada erro. */
export type ErrorScreenKind = 'error' | 'offline' | 'conflict' | 'forbidden';

export function screenKindForError(error: unknown): ErrorScreenKind {
  switch (toAppError(error).kind) {
    case 'unauthenticated':
    case 'forbidden':
    case 'not-found':
      return 'forbidden';
    case 'conflict':
      return 'conflict';
    case 'offline':
      return 'offline';
    case 'validation':
    case 'unexpected':
      return 'error';
  }
}
