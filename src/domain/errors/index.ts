/** Erros de domínio (card #18). Importe daqui: `import { AppError } from '@/domain/errors'`. */
export {
  AppError,
  appErrorKindFromHttpStatus,
  isAppError,
  isRetryable,
  screenKindForError,
  toAppError,
  type AppErrorKind,
  type ErrorScreenKind,
} from './app-error';
