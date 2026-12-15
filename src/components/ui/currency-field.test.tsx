// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MAX_AMOUNT, money, type CurrencyCode, type Money } from '@/domain/money';

import { CurrencyField } from './index';

const NBSP = ' ';

afterEach(cleanup);

/** Formulário de teste que guarda o valor e mostra os centavos, como uma tela faria. */
function Form({
  currency = 'BRL',
  initial = null,
  allowNegative,
  onChange,
}: {
  currency?: CurrencyCode;
  initial?: Money | null;
  allowNegative?: boolean;
  onChange?: (value: Money | null) => void;
}) {
  const [value, setValue] = useState<Money | null>(initial);
  return (
    <CurrencyField
      label="Valor"
      currency={currency}
      value={value}
      allowNegative={allowNegative}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

describe('CurrencyField', () => {
  it('os dígitos entram pela direita e viram centavos em bigint', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Form onChange={onChange} />);

    const input = screen.getByRole('textbox', { name: 'Valor' });
    await user.type(input, '1');
    expect(input).toHaveValue(`R$${NBSP}0,01`);
    await user.type(input, '23456');
    expect(input).toHaveValue(`R$${NBSP}1.234,56`);
    expect(onChange).toHaveBeenLastCalledWith(money(123456n, 'BRL'));
  });

  it('ignora letras e símbolos digitados', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Form onChange={onChange} />);

    await user.type(screen.getByRole('textbox', { name: 'Valor' }), '1a,.5');
    expect(onChange).toHaveBeenLastCalledWith(money(15n, 'BRL'));
  });

  it('apagar tira o último dígito e, sem dígitos, o valor fica vazio', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Form initial={money(123n, 'BRL')} onChange={onChange} />);

    const input = screen.getByRole('textbox', { name: 'Valor' });
    await user.type(input, '{Backspace}');
    expect(input).toHaveValue(`R$${NBSP}0,12`);
    await user.type(input, '{Backspace}{Backspace}');
    expect(input).toHaveValue(`R$${NBSP}0,00`);
    await user.clear(input);
    expect(input).toHaveValue('');
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('usa a moeda informada', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Form currency="EUR" onChange={onChange} />);

    const input = screen.getByRole('textbox', { name: 'Valor' });
    expect(input).toHaveAttribute('placeholder', '€ 0,00');
    await user.type(input, '999');
    expect(input).toHaveValue(`€${NBSP}9,99`);
    expect(onChange).toHaveBeenLastCalledWith(money(999n, 'EUR'));
  });

  it('valor em outra moeda é tratado como vazio e não troca a moeda sem aviso', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Form currency="BRL" initial={money(500n, 'USD')} onChange={onChange} />);

    const input = screen.getByRole('textbox', { name: 'Valor' });
    expect(input).toHaveValue('');
    await user.type(input, '7');
    expect(onChange).toHaveBeenLastCalledWith(money(7n, 'BRL'));
    expect(input).toHaveValue(`R$${NBSP}0,07`);
  });

  it('negativo só quando permitido', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Form onChange={onChange} />);

    await user.type(screen.getByRole('textbox', { name: 'Valor' }), '-5');
    expect(onChange).toHaveBeenLastCalledWith(money(5n, 'BRL'));
  });

  it('com allowNegative, "-" antes dos números deixa o valor negativo', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Form allowNegative onChange={onChange} />);

    const input = screen.getByRole('textbox', { name: 'Valor' });
    await user.type(input, '-');
    expect(input).toHaveValue('-');
    await user.type(input, '250');
    expect(input).toHaveValue(`-R$${NBSP}2,50`);
    expect(onChange).toHaveBeenLastCalledWith(money(-250n, 'BRL'));
  });

  it('quando a tela limpa o valor por fora, o "-" antigo não volta', async () => {
    const user = userEvent.setup();
    function ResettableForm() {
      const [value, setValue] = useState<Money | null>(null);
      return (
        <>
          <CurrencyField label="Valor" currency="BRL" value={value} onChange={setValue} allowNegative />
          <button type="button" onClick={() => setValue(null)}>
            Limpar
          </button>
        </>
      );
    }
    render(<ResettableForm />);

    const input = screen.getByRole('textbox', { name: 'Valor' });
    await user.type(input, '-990');
    expect(input).toHaveValue(`-R$${NBSP}9,90`);
    await user.click(screen.getByRole('button', { name: 'Limpar' }));
    expect(input).toHaveValue('');
    await user.type(input, '5');
    expect(input).toHaveValue(`R$${NBSP}0,05`);
  });

  it('não aceita dígitos além do limite seguro', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Form initial={money(MAX_AMOUNT, 'BRL')} onChange={onChange} />);

    const input = screen.getByRole('textbox', { name: 'Valor' });
    await user.type(input, '9');
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue(`R$${NBSP}90.071.992.547.409,91`);
  });

  it('mostra erro do TextField em texto', () => {
    render(
      <CurrencyField label="Valor" currency="BRL" value={null} onChange={() => {}} error="Informe um valor." />,
    );
    expect(screen.getByText('Erro: Informe um valor.')).toBeInTheDocument();
    expect(screen.getByLabelText('Valor')).toHaveAttribute('aria-invalid', 'true');
  });
});
