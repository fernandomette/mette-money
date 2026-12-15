/**
 * Módulo de dinheiro (card #11). Importe daqui: `import { parseMoney, formatMoney } from '@/domain/money'`.
 * Regra pura, sem React: valores em centavos (`bigint`) com moeda obrigatória.
 */
export { currencies, currencyCodes, isCurrencyCode, type Currency, type CurrencyCode } from './currency';
export {
  CurrencyMismatchError,
  MAX_AMOUNT,
  MIN_AMOUNT,
  MoneyRangeError,
  add,
  compare,
  equals,
  formatAmount,
  formatMoney,
  fromMinorUnits,
  isInRange,
  isNegative,
  isZero,
  money,
  negate,
  parseMoney,
  parseMoneyErrorMessages,
  subtract,
  sum,
  toMinorUnitsString,
  zero,
  type Money,
  type ParseMoneyResult,
} from './money';
