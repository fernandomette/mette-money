import { describe, expect, it } from 'vitest';

import {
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
  isCurrencyCode,
  isNegative,
  isZero,
  money,
  negate,
  parseMoney,
  subtract,
  sum,
  toMinorUnitsString,
  zero,
} from './index';

const NBSP = ' ';
const brl = (amount: bigint) => money(amount, 'BRL');

/** Atalho: lê o texto e devolve os centavos (ou falha o teste). */
function cents(text: string, currency: 'BRL' | 'USD' | 'EUR' = 'BRL'): bigint {
  const result = parseMoney(text, currency);
  if (!result.ok) throw new Error(`"${text}" deveria ser válido, deu ${result.error}`);
  return result.value.amount;
}

describe('criação e faixa', () => {
  it('guarda centavos inteiros com a moeda', () => {
    expect(brl(1234n)).toEqual({ amount: 1234n, currency: 'BRL' });
    expect(Object.isFrozen(brl(1n))).toBe(true);
  });

  it('aceita exatamente os limites e recusa um centavo além', () => {
    expect(money(MAX_AMOUNT, 'BRL').amount).toBe(9007199254740991n);
    expect(money(MIN_AMOUNT, 'BRL').amount).toBe(-9007199254740991n);
    expect(() => money(MAX_AMOUNT + 1n, 'BRL')).toThrow(MoneyRangeError);
    expect(() => money(MIN_AMOUNT - 1n, 'BRL')).toThrow(MoneyRangeError);
  });

  it('fromMinorUnits aceita bigint, texto de dígitos e number inteiro seguro', () => {
    expect(fromMinorUnits(150n, 'USD')).toEqual(money(150n, 'USD'));
    expect(fromMinorUnits('-9007199254740991', 'BRL').amount).toBe(MIN_AMOUNT);
    expect(fromMinorUnits(150, 'EUR').amount).toBe(150n);
  });

  it('fromMinorUnits recusa number decimal, inseguro e texto inválido', () => {
    expect(() => fromMinorUnits(12.34, 'BRL')).toThrow(MoneyRangeError);
    expect(() => fromMinorUnits(2 ** 53, 'BRL')).toThrow(MoneyRangeError);
    expect(() => fromMinorUnits('12,34', 'BRL')).toThrow(MoneyRangeError);
    expect(() => fromMinorUnits('9007199254740992', 'BRL')).toThrow(MoneyRangeError);
  });

  it('volta para texto sem perder dígitos', () => {
    expect(toMinorUnitsString(money(MAX_AMOUNT, 'BRL'))).toBe('9007199254740991');
  });

  it('reconhece só as moedas suportadas', () => {
    expect(isCurrencyCode('EUR')).toBe(true);
    expect(isCurrencyCode('GBP')).toBe(false);
    expect(isCurrencyCode('toString')).toBe(false);
  });
});

describe('soma e subtração', () => {
  it('soma sem erro de ponto flutuante (0,10 + 0,20 = 0,30)', () => {
    expect(add(brl(10n), brl(20n)).amount).toBe(30n);
  });

  it('lida com negativos', () => {
    expect(subtract(brl(100n), brl(250n)).amount).toBe(-150n);
    expect(add(brl(-100n), brl(-1n)).amount).toBe(-101n);
    expect(negate(brl(5n)).amount).toBe(-5n);
    expect(isNegative(brl(-1n))).toBe(true);
    expect(isZero(add(brl(7n), brl(-7n)))).toBe(true);
  });

  it('moedas diferentes não somam, não subtraem e não se comparam', () => {
    const real = brl(100n);
    const dolar = money(100n, 'USD');
    expect(() => add(real, dolar)).toThrow(CurrencyMismatchError);
    expect(() => subtract(real, dolar)).toThrow(CurrencyMismatchError);
    expect(() => compare(real, dolar)).toThrow(CurrencyMismatchError);
    expect(() => sum([real, dolar], 'BRL')).toThrow(CurrencyMismatchError);
    expect(equals(real, dolar)).toBe(false);
  });

  it('estouro da faixa é recusado em vez de perder precisão', () => {
    expect(() => add(money(MAX_AMOUNT, 'BRL'), brl(1n))).toThrow(MoneyRangeError);
    expect(() => subtract(money(MIN_AMOUNT, 'BRL'), brl(1n))).toThrow(MoneyRangeError);
  });

  it('soma listas e compara valores', () => {
    expect(sum([brl(1n), brl(2n), brl(3n)], 'BRL').amount).toBe(6n);
    expect(sum([], 'EUR')).toEqual(zero('EUR'));
    expect(compare(brl(1n), brl(2n))).toBe(-1);
    expect(compare(brl(2n), brl(2n))).toBe(0);
    expect(compare(brl(3n), brl(2n))).toBe(1);
  });
});

describe('formatação pt-BR', () => {
  it('formata com símbolo, milhares e centavos', () => {
    expect(formatMoney(brl(123456n))).toBe(`R$${NBSP}1.234,56`);
    expect(formatMoney(money(5n, 'USD'))).toBe(`US$${NBSP}0,05`);
    expect(formatMoney(money(1000n, 'EUR'))).toBe(`€${NBSP}10,00`);
    expect(formatMoney(brl(0n))).toBe(`R$${NBSP}0,00`);
  });

  it('negativos levam o sinal antes do símbolo', () => {
    expect(formatMoney(brl(-123456n))).toBe(`-R$${NBSP}1.234,56`);
    expect(formatAmount(brl(-5n))).toBe('-0,05');
  });

  it('formata os limites sem perder dígitos', () => {
    expect(formatAmount(money(MAX_AMOUNT, 'BRL'))).toBe('90.071.992.547.409,91');
    expect(formatAmount(money(MIN_AMOUNT, 'BRL'))).toBe('-90.071.992.547.409,91');
  });

  it('segue o mesmo padrão do Intl pt-BR (comparado com inteiros, nunca float)', () => {
    for (const code of ['BRL', 'USD', 'EUR'] as const) {
      const intl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: code });
      expect(formatMoney(money(123400n, code))).toBe(intl.format(1234n));
      expect(formatMoney(money(-123400n, code))).toBe(intl.format(-1234n));
    }
  });
});

describe('leitura de texto', () => {
  it('lê formatos comuns', () => {
    expect(cents('1.234,56')).toBe(123456n);
    expect(cents('1234,56')).toBe(123456n);
    expect(cents('R$ 1.234,56')).toBe(123456n);
    expect(cents(`R$${NBSP}10`)).toBe(1000n);
    expect(cents('0,5')).toBe(50n);
    expect(cents('10,')).toBe(1000n);
    expect(cents('  7  ')).toBe(700n);
    expect(cents('US$ 3,10', 'USD')).toBe(310n);
  });

  it('lê negativos com sinal antes ou depois do símbolo', () => {
    expect(cents('-1.234,56')).toBe(-123456n);
    expect(cents('-R$ 0,05')).toBe(-5n);
    expect(cents('R$ -0,05')).toBe(-5n);
    expect(cents('+2,00')).toBe(200n);
  });

  it('arredonda a terceira casa para o centavo mais próximo, empate longe do zero', () => {
    expect(cents('0,004')).toBe(0n);
    expect(cents('0,005')).toBe(1n);
    expect(cents('1,995')).toBe(200n);
    expect(cents('1,9949')).toBe(199n);
    expect(cents('-0,005')).toBe(-1n);
    expect(cents('-0,004')).toBe(0n);
    expect(cents('2,675')).toBe(268n); // em float, 2.675 * 100 dá 267.49999...
  });

  it('recusa vazio, formato errado e valores fora da faixa', () => {
    expect(parseMoney('', 'BRL')).toEqual({ ok: false, error: 'vazio' });
    expect(parseMoney('   ', 'BRL')).toEqual({ ok: false, error: 'vazio' });
    expect(parseMoney('abc', 'BRL')).toEqual({ ok: false, error: 'formato' });
    expect(parseMoney('1.23,45', 'BRL')).toEqual({ ok: false, error: 'formato' });
    expect(parseMoney('12.5', 'BRL')).toEqual({ ok: false, error: 'formato' });
    expect(parseMoney('--1', 'BRL')).toEqual({ ok: false, error: 'formato' });
    expect(parseMoney('-R$ -1', 'BRL')).toEqual({ ok: false, error: 'formato' });
    expect(parseMoney('1e3', 'BRL')).toEqual({ ok: false, error: 'formato' });
    expect(parseMoney('90.071.992.547.409,92', 'BRL')).toEqual({ ok: false, error: 'faixa' });
    expect(cents('90.071.992.547.409,91')).toBe(MAX_AMOUNT);
  });

  it('ida e volta: formatar e ler devolve o mesmo valor', () => {
    for (const amount of [0n, 1n, -1n, 99n, 100n, 123456789n, -987654321n, MAX_AMOUNT, MIN_AMOUNT]) {
      expect(cents(formatMoney(brl(amount)))).toBe(amount);
    }
  });
});
