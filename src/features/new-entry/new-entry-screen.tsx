import { useState } from 'react';
import { View } from 'react-native';
import { z } from 'zod';

import { ScreenContainer } from '@/components/shell/screen-container';
import { AlertBanner, Button, FormErrorSummary, Panel, Select, TextField, useZodForm } from '@/components/ui';
import { formatMoney, parseMoney, parseMoneyErrorMessages } from '@/domain/money';
import { accounts, categories } from '@/fixtures';
import { spacing } from '@/theme';

const entryTypes = [
  { value: 'despesa', label: 'Despesa' },
  { value: 'receita', label: 'Receita' },
  { value: 'transferencia', label: 'Transferência' },
  { value: 'cartao', label: 'Compra no cartão' },
] as const;

const accountOptions = accounts
  .filter((account) => account.includeInAvailable)
  .map((account) => ({ value: account.id, label: account.name }));

const required = (message: string) => z.string().min(1, message);

/** Regras do formulário. O valor passa pelo módulo de dinheiro: centavos exatos, sem float. */
const entrySchema = z.object({
  tipo: required('Escolha o tipo do lançamento.'),
  valor: z.string().transform((text, ctx) => {
    const parsed = parseMoney(text, 'BRL');
    if (parsed.ok && parsed.value.amount > 0n) return parsed.value;
    ctx.addIssue({
      code: 'custom',
      message: parsed.ok ? 'Informe um valor maior que zero.' : parseMoneyErrorMessages[parsed.error],
    });
    return z.NEVER;
  }),
  categoria: required('Escolha a categoria.'),
  conta: required('Escolha a conta.'),
  data: z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/, 'Use o formato dd/mm/aaaa.'),
});

const initialValues = { tipo: '', valor: '', categoria: '', conta: '', data: '15/12/2026' };

/**
 * Aba Lançar (protótipo 10.2 "Novo lançamento"). Valida como o formulário real vai validar,
 * mas não grava nada: nesta etapa os dados são fictícios.
 */
export function NewEntryScreen() {
  const form = useZodForm(entrySchema, initialValues);
  const [saved, setSaved] = useState<string | null>(null);

  const label = (list: readonly { value: string; label: string }[], value: string) =>
    list.find((option) => option.value === value)?.label ?? value;

  return (
    <ScreenContainer title="Lançar">
      {saved ? (
        <AlertBanner
          tone="success"
          title="Lançamento fictício conferido"
          message={`${saved}. Nada foi gravado: os dados desta etapa são fictícios.`}
          onDismiss={() => setSaved(null)}
        />
      ) : null}
      {form.errorList.length > 0 ? (
        <FormErrorSummary messages={form.errorList.map((error) => error.message)} submitCount={form.submitCount} />
      ) : null}
      <Panel>
        <View style={{ gap: spacing.md }}>
          <Select
            label="Tipo"
            options={entryTypes}
            value={form.values.tipo || null}
            onChange={(value) => form.setValue('tipo', value)}
            error={form.errors.tipo}
          />
          <TextField
            label="Valor (R$)"
            value={form.values.valor}
            onChangeText={(text) => form.setValue('valor', text)}
            error={form.errors.valor}
            placeholder="0,00"
            inputMode="decimal"
          />
          <Select
            label="Categoria"
            options={categories}
            value={form.values.categoria || null}
            onChange={(value) => form.setValue('categoria', value)}
            error={form.errors.categoria}
          />
          <Select
            label="Conta"
            options={accountOptions}
            value={form.values.conta || null}
            onChange={(value) => form.setValue('conta', value)}
            error={form.errors.conta}
          />
          <TextField
            label="Data"
            value={form.values.data}
            onChangeText={(text) => form.setValue('data', text)}
            error={form.errors.data}
            hint="dd/mm/aaaa"
          />
        </View>
      </Panel>
      <Button
        label="Salvar lançamento"
        onPress={form.handleSubmit((data) => {
          setSaved(
            `${label(entryTypes, data.tipo)} de ${formatMoney(data.valor)} em ${label(categories, data.categoria)}`,
          );
          form.reset();
        })}
      />
    </ScreenContainer>
  );
}
