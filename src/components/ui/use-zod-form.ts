import { useState } from 'react';
import type { z } from 'zod';

/** Schema Zod de um formulário de campos de texto (o que o usuário digita é sempre texto). */
type FormSchema = z.ZodType<unknown, Record<string, string>>;

type FieldName<S extends FormSchema> = Extract<keyof z.input<S>, string>;

export type FormError<K extends string = string> = {
  /** Campo com problema, ou `undefined` para erro do formulário inteiro (ex.: `refine` sem `path`). */
  field?: K;
  message: string;
};

export type ZodForm<S extends FormSchema> = {
  values: z.input<S>;
  /** Primeiro erro de cada campo. Passe para o `error` do `TextField`. */
  errors: Partial<Record<FieldName<S>, string>>;
  /** Todos os erros na ordem dos campos, para o `FormErrorSummary`. Vazio antes do primeiro envio. */
  errorList: FormError<FieldName<S>>[];
  /** Quantas vezes o usuário tentou enviar. Muda a cada envio, para o resumo de erros ser anunciado de novo. */
  submitCount: number;
  setValue: (field: FieldName<S>, value: string) => void;
  /** Devolve a função do botão "Salvar": valida e, se estiver tudo certo, chama `onValid` com os dados já convertidos pelo Zod. */
  handleSubmit: (onValid: (data: z.output<S>) => void) => () => void;
  reset: () => void;
};

/**
 * Estado e validação de um formulário com Zod.
 *
 * - Valida no envio, não a cada tecla: o usuário não leva bronca enquanto ainda digita.
 * - Depois do primeiro envio, revalida a cada alteração, para o erro sumir assim que for corrigido.
 * - A regra fica no schema Zod (a mesma ideia da validação das respostas da API): a tela só mostra.
 *
 * @example
 * const form = useZodForm(schema, { descricao: '', valor: '' });
 * <TextField label="Descrição" value={form.values.descricao} error={form.errors.descricao}
 *   onChangeText={(text) => form.setValue('descricao', text)} />
 * <Button label="Salvar" onPress={form.handleSubmit((data) => salvar(data))} />
 */
export function useZodForm<S extends FormSchema>(schema: S, initialValues: z.input<S>): ZodForm<S> {
  const [values, setValues] = useState(initialValues);
  const [submitCount, setSubmitCount] = useState(0);

  function validate(current: z.input<S>) {
    const result = schema.safeParse(current);
    if (result.success) return { success: true as const, data: result.data };

    const fields = Object.keys(current);
    const isField = (key: unknown): key is FieldName<S> => typeof key === 'string' && fields.includes(key);
    const errors: FormError<FieldName<S>>[] = [];
    for (const issue of result.error.issues) {
      const [first] = issue.path;
      const field = isField(first) ? first : undefined;
      // Um erro por campo (o primeiro): uma lista de três problemas no mesmo campo só confunde.
      if (field !== undefined && errors.some((error) => error.field === field)) continue;
      errors.push({ field, message: issue.message });
    }
    // Ordem dos campos na tela, para o resumo bater com a leitura de cima para baixo.
    errors.sort((a, b) => order(fields, a.field) - order(fields, b.field));
    return { success: false as const, errors };
  }

  // Erros derivados dos valores atuais, não guardados à parte: antes do primeiro envio não há
  // erro; depois dele, cada alteração revalida sozinha e o erro some assim que é corrigido.
  const validation = submitCount > 0 ? validate(values) : undefined;
  const errorList = validation && !validation.success ? validation.errors : [];
  const errors: Partial<Record<FieldName<S>, string>> = {};
  for (const error of errorList) {
    if (error.field !== undefined) errors[error.field] = error.message;
  }

  return {
    values,
    errors,
    errorList,
    submitCount,
    setValue(field, value) {
      // Forma funcional: duas alterações no mesmo ciclo (ex.: autocompletar) não se perdem.
      setValues((previous) => ({ ...previous, [field]: value }));
    },
    handleSubmit(onValid) {
      return () => {
        const result = validate(values);
        setSubmitCount((count) => count + 1);
        if (result.success) onValid(result.data);
      };
    },
    reset() {
      setValues(initialValues);
      setSubmitCount(0);
    },
  };
}

/** Posição do campo no formulário; erros gerais vão para o fim. */
function order(fields: string[], field: string | undefined) {
  return field === undefined ? fields.length : fields.indexOf(field);
}
