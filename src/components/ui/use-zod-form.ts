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
  const [errorList, setErrorList] = useState<FormError<FieldName<S>>[]>([]);
  const [submitCount, setSubmitCount] = useState(0);

  function validate(next: z.input<S>) {
    const result = schema.safeParse(next);
    if (result.success) return { data: result.data as z.output<S>, errors: [] };

    const fields = Object.keys(next);
    const errors: FormError<FieldName<S>>[] = [];
    for (const issue of result.error.issues) {
      const [first] = issue.path;
      const field = typeof first === 'string' && fields.includes(first) ? (first as FieldName<S>) : undefined;
      // Um erro por campo (o primeiro): uma lista de três problemas no mesmo campo só confunde.
      if (field !== undefined && errors.some((error) => error.field === field)) continue;
      errors.push({ field, message: issue.message });
    }
    // Ordem dos campos na tela, para o resumo bater com a leitura de cima para baixo.
    errors.sort((a, b) => order(fields, a.field) - order(fields, b.field));
    return { data: undefined, errors };
  }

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
      const next = { ...values, [field]: value };
      setValues(next);
      if (submitCount > 0) setErrorList(validate(next).errors);
    },
    handleSubmit(onValid) {
      return () => {
        const { data, errors: found } = validate(values);
        setSubmitCount((count) => count + 1);
        setErrorList(found);
        if (found.length === 0) onValid(data as z.output<S>);
      };
    },
    reset() {
      setValues(initialValues);
      setErrorList([]);
      setSubmitCount(0);
    },
  };
}

/** Posição do campo no formulário; erros gerais vão para o fim. */
function order(fields: string[], field: string | undefined) {
  return field === undefined ? fields.length : fields.indexOf(field);
}
