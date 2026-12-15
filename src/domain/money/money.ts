/**
 * Dinheiro em unidades mínimas (centavos), com moeda obrigatória.
 *
 * Regra da spec (seção 4): nada de ponto flutuante. Por isso o valor é um `bigint` inteiro de
 * centavos (R$ 12,34 -> 1234n) e toda conta, leitura e formatação trabalha com inteiros e texto,
 * nunca com `number` decimal (0.1 + 0.2 !== 0.3 em ponto flutuante).
 */
import { currencies, type CurrencyCode } from './currency';

export type Money = {
  /** Valor em unidades mínimas (centavos). Pode ser negativo. */
  readonly amount: bigint;
  readonly currency: CurrencyCode;
};

/**
 * Maior valor absoluto aceito, em centavos: 9.007.199.254.740.991 (cerca de R$ 90 trilhões).
 * É o maior inteiro que o JSON (e portanto o Supabase/PostgREST) transporta sem perder dígitos,
 * e cabe com folga no `bigint` do Postgres. Fora dessa faixa o valor é recusado, nunca truncado.
 */
export const MAX_AMOUNT = BigInt(Number.MAX_SAFE_INTEGER);
export const MIN_AMOUNT = -MAX_AMOUNT;

/** Tentativa de somar, subtrair ou comparar valores de moedas diferentes. */
export class CurrencyMismatchError extends Error {
  constructor(a: CurrencyCode, b: CurrencyCode) {
    super(`Moedas diferentes não podem ser combinadas diretamente (${a} e ${b}).`);
    this.name = 'CurrencyMismatchError';
  }
}

/** Valor fora da faixa segura (`MIN_AMOUNT` a `MAX_AMOUNT`) ou que não é inteiro. */
export class MoneyRangeError extends Error {
  constructor(message = 'Valor fora da faixa permitida.') {
    super(message);
    this.name = 'MoneyRangeError';
  }
}

export function isInRange(amount: bigint): boolean {
  return amount >= MIN_AMOUNT && amount <= MAX_AMOUNT;
}

/** Cria um valor a partir de centavos já inteiros. Lança `MoneyRangeError` fora da faixa. */
export function money(amount: bigint, currency: CurrencyCode): Money {
  if (!isInRange(amount)) throw new MoneyRangeError();
  return Object.freeze({ amount, currency });
}

export function zero(currency: CurrencyCode): Money {
  return money(0n, currency);
}

/**
 * Converte centavos vindos de fora (API, banco, fixture) para `Money`.
 * Aceita `bigint`, texto só com dígitos ("-1234") ou `number` inteiro seguro.
 * Um `number` com casas decimais (12.34) é recusado: ele já seria um valor em reais em
 * ponto flutuante, exatamente o que este módulo evita.
 */
export function fromMinorUnits(value: bigint | number | string, currency: CurrencyCode): Money {
  if (typeof value === 'bigint') return money(value, currency);
  if (typeof value === 'number') {
    if (!Number.isSafeInteger(value)) {
      throw new MoneyRangeError('Centavos precisam ser um número inteiro dentro da faixa segura.');
    }
    return money(BigInt(value), currency);
  }
  if (!/^-?\d+$/.test(value)) {
    throw new MoneyRangeError('Centavos em texto precisam ter só dígitos, com sinal opcional.');
  }
  return money(BigInt(value), currency);
}

/** Centavos como texto, para enviar à API sem passar por `number`. */
export function toMinorUnitsString(value: Money): string {
  return value.amount.toString();
}

function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) throw new CurrencyMismatchError(a.currency, b.currency);
}

/** Soma. Moedas diferentes lançam `CurrencyMismatchError`; estouro lança `MoneyRangeError`. */
export function add(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(a.amount + b.amount, a.currency);
}

/** Subtração (a - b), com as mesmas proteções de `add`. */
export function subtract(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(a.amount - b.amount, a.currency);
}

/** Soma uma lista. Lista vazia dá zero na moeda informada. */
export function sum(values: readonly Money[], currency: CurrencyCode): Money {
  return values.reduce(add, zero(currency));
}

export function negate(value: Money): Money {
  return money(-value.amount, value.currency);
}

/** -1 se a < b, 0 se iguais, 1 se a > b. Só compara valores da mesma moeda. */
export function compare(a: Money, b: Money): -1 | 0 | 1 {
  assertSameCurrency(a, b);
  if (a.amount === b.amount) return 0;
  return a.amount < b.amount ? -1 : 1;
}

/** Igualdade de valor e moeda (R$ 1,00 não é igual a US$ 1,00). */
export function equals(a: Money, b: Money): boolean {
  return a.currency === b.currency && a.amount === b.amount;
}

export function isZero(value: Money): boolean {
  return value.amount === 0n;
}

export function isNegative(value: Money): boolean {
  return value.amount < 0n;
}

// ---------------------------------------------------------------------------------------------
// Texto <-> centavos (padrão brasileiro: ponto nos milhares, vírgula nos decimais)
// ---------------------------------------------------------------------------------------------

/** Espaço que não quebra linha entre símbolo e número, como no `Intl` pt-BR. */
const NBSP = ' ';

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Valor sem o símbolo da moeda, no padrão pt-BR: 123456n -> "1.234,56"; -5n -> "-0,05".
 * Usado dentro do campo de moeda e em tabelas que já mostram a moeda no cabeçalho.
 */
export function formatAmount(value: Money): string {
  const { minorUnits } = currencies[value.currency];
  const negative = value.amount < 0n;
  const digits = (negative ? -value.amount : value.amount).toString().padStart(minorUnits + 1, '0');
  const integerPart = digits.slice(0, digits.length - minorUnits);
  const fractionPart = digits.slice(digits.length - minorUnits);
  return `${negative ? '-' : ''}${groupThousands(integerPart)},${fractionPart}`;
}

/** Valor com símbolo, no padrão pt-BR: "R$ 1.234,56", "-US$ 0,05", "€ 10,00". */
export function formatMoney(value: Money): string {
  const { symbol } = currencies[value.currency];
  const text = formatAmount(value);
  return text.startsWith('-') ? `-${symbol}${NBSP}${text.slice(1)}` : `${symbol}${NBSP}${text}`;
}

export type ParseMoneyResult =
  | { ok: true; value: Money }
  | { ok: false; error: 'vazio' | 'formato' | 'faixa' };

/** Mensagens prontas para mostrar ao usuário quando `parseMoney` falha. */
export const parseMoneyErrorMessages: Record<Extract<ParseMoneyResult, { ok: false }>['error'], string> = {
  vazio: 'Informe um valor.',
  formato: 'Use o formato 1.234,56.',
  faixa: 'Valor fora da faixa permitida.',
};

const symbolPattern = Object.values(currencies)
  .map((currency) => currency.symbol.replace(/[$]/g, '\\$'))
  .join('|');

// Sinal (antes ou depois do símbolo), símbolo opcional, parte inteira com ou sem pontos de
// milhar e parte decimal opcional depois da vírgula.
const moneyPattern = new RegExp(
  `^([+-])?\\s*(?:${symbolPattern})?\\s*([+-])?\\s*(\\d{1,3}(?:\\.\\d{3})+|\\d+)(?:,(\\d*))?$`,
);

/**
 * Lê um valor digitado no padrão brasileiro e devolve centavos exatos.
 * Exemplos: "1.234,56", "R$ 10", "-0,5", "1234,567".
 *
 * Arredondamento: com mais casas do que a moeda tem, arredonda para o centavo mais próximo e,
 * no empate (meio centavo), para longe do zero: "0,005" -> 1 centavo; "-0,005" -> -1 centavo.
 * É determinístico e simétrico para negativos. Tudo feito com dígitos e `bigint`.
 */
export function parseMoney(text: string, currency: CurrencyCode): ParseMoneyResult {
  const trimmed = text.trim().replace(/ /g, ' ');
  if (trimmed === '') return { ok: false, error: 'vazio' };

  const match = moneyPattern.exec(trimmed);
  if (!match) return { ok: false, error: 'formato' };
  const [, signBefore, signAfter, integerText = '0', fractionText = ''] = match;
  if (signBefore && signAfter) return { ok: false, error: 'formato' };
  const negative = (signBefore ?? signAfter) === '-';

  const { minorUnits } = currencies[currency];
  const integerDigits = integerText.replace(/\./g, '');
  const kept = fractionText.slice(0, minorUnits).padEnd(minorUnits, '0');
  const firstDropped = fractionText.charAt(minorUnits);

  let magnitude = BigInt(integerDigits + kept);
  if (firstDropped !== '' && firstDropped >= '5') magnitude += 1n;

  const amount = negative ? -magnitude : magnitude;
  if (!isInRange(amount)) return { ok: false, error: 'faixa' };
  return { ok: true, value: money(amount, currency) };
}
