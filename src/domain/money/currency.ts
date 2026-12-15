/**
 * Moedas aceitas pelo Mette Money. Todo valor em dinheiro carrega uma delas (moeda obrigatória,
 * spec seção 4). Para acrescentar outra moeda, basta uma nova entrada em `currencies`.
 */
export const currencies = {
  BRL: { code: 'BRL', name: 'Real', symbol: 'R$', minorUnits: 2 },
  USD: { code: 'USD', name: 'Dólar americano', symbol: 'US$', minorUnits: 2 },
  EUR: { code: 'EUR', name: 'Euro', symbol: '€', minorUnits: 2 },
} as const;

export type CurrencyCode = keyof typeof currencies;

export type Currency = (typeof currencies)[CurrencyCode];

export const currencyCodes = Object.keys(currencies) as CurrencyCode[];

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return typeof value === 'string' && Object.hasOwn(currencies, value);
}
