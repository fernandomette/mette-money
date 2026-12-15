import { useState } from 'react';

import {
  currencies,
  formatMoney,
  isInRange,
  money,
  type CurrencyCode,
  type Money,
} from '@/domain/money';

import { TextField, type TextFieldProps } from './text-field';

export type CurrencyFieldProps = Omit<
  TextFieldProps,
  'value' | 'defaultValue' | 'onChange' | 'onChangeText' | 'keyboardType' | 'inputMode'
> & {
  /** Moeda dos valores digitados. Obrigatória: não existe valor sem moeda. */
  currency: CurrencyCode;
  /** Valor atual em centavos, ou `null` quando o campo está vazio. */
  value: Money | null;
  onChange: (value: Money | null) => void;
  /** Permite valores negativos digitando "-" (ex.: ajuste ou estorno). Padrão: não. */
  allowNegative?: boolean;
};

/**
 * Campo de valor em dinheiro. Usa o `TextField` (mesmo rótulo, erro, dica e foco) e nunca usa
 * ponto flutuante: só os dígitos digitados são lidos e viram centavos direto com `BigInt`.
 *
 * Os números entram pela direita, como em caixa eletrônico: 1 -> R$ 0,01; 12 -> R$ 0,12;
 * 1234 -> R$ 12,34. Apagar tira o último dígito. Com `allowNegative`, um "-" deixa o valor negativo
 * e apagar o "-" volta para positivo. Valores além do limite seguro são ignorados.
 *
 * Um `value` em outra moeda que não a `currency` do campo é tratado como campo vazio: o campo nunca
 * mostra um valor em uma moeda e emite o próximo dígito em outra.
 */
export function CurrencyField({
  currency,
  value,
  onChange,
  allowNegative = false,
  placeholder,
  ...textFieldProps
}: CurrencyFieldProps) {
  // Guarda o "-" digitado enquanto ainda não há valor (0 não tem sinal em bigint), junto com o
  // valor que o campo emitiu. Se a tela trocar o valor por fora (ex.: limpar ao mudar a moeda),
  // o rascunho deixa de valer e o "-" antigo não reaparece.
  const [draft, setDraft] = useState<{ negative: boolean; emitted: Money | null }>({
    negative: false,
    emitted: null,
  });
  const { symbol } = currencies[currency];
  const current = value !== null && value.currency === currency ? value : null;

  const showMinusOnly =
    allowNegative &&
    draft.negative &&
    draft.emitted === current &&
    (current === null || current.amount === 0n);
  const text =
    current === null
      ? showMinusOnly
        ? '-'
        : ''
      : showMinusOnly
        ? `-${formatMoney(current)}`
        : formatMoney(current);

  function handleChangeText(next: string) {
    const negative = allowNegative && next.includes('-');
    const digits = next.replace(/\D/g, '');

    if (digits === '') {
      setDraft({ negative, emitted: null });
      onChange(null);
      return;
    }
    const magnitude = BigInt(digits);
    const amount = negative ? -magnitude : magnitude;
    if (!isInRange(amount)) return;
    const emitted = money(amount, currency);
    setDraft({ negative, emitted });
    onChange(emitted);
  }

  return (
    <TextField
      {...textFieldProps}
      value={text}
      onChangeText={handleChangeText}
      placeholder={placeholder ?? `${symbol} 0,00`}
      // Teclado só de números; com negativo, o teclado precisa ter o "-".
      keyboardType={allowNegative ? 'numbers-and-punctuation' : 'number-pad'}
      inputMode={allowNegative ? 'text' : 'numeric'}
    />
  );
}
