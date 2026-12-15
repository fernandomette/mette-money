import { describe, expect, it } from 'vitest';

import { novoAmbienteInicial, novoAmbienteSchema } from './novo-ambiente';

const valido = { nome: '  Financeiro familiar  ', tipo: 'familiar', moeda: 'BRL', fuso: 'America/Sao_Paulo' };

describe('novoAmbienteSchema', () => {
  it('aceita dados válidos e tira espaços do nome', () => {
    expect(novoAmbienteSchema.parse(valido)).toEqual({ ...valido, nome: 'Financeiro familiar' });
  });

  it('valores iniciais pedem nome e tipo, com moeda e fuso sugeridos', () => {
    const resultado = novoAmbienteSchema.safeParse(novoAmbienteInicial);
    expect(resultado.success).toBe(false);
    const campos = resultado.error?.issues.map((issue) => issue.path[0]);
    expect(campos).toEqual(['nome', 'tipo']);
  });

  it('nome curto, longo ou só de espaços é recusado', () => {
    expect(novoAmbienteSchema.safeParse({ ...valido, nome: ' a ' }).success).toBe(false);
    expect(novoAmbienteSchema.safeParse({ ...valido, nome: '    ' }).success).toBe(false);
    expect(novoAmbienteSchema.safeParse({ ...valido, nome: 'x'.repeat(61) }).success).toBe(false);
    expect(novoAmbienteSchema.safeParse({ ...valido, nome: 'x'.repeat(60) }).success).toBe(true);
  });

  it('tipo, moeda e fuso fora da lista são recusados com mensagem em português', () => {
    const resultado = novoAmbienteSchema.safeParse({ ...valido, tipo: 'mei', moeda: 'JPY', fuso: 'Mars/Base' });
    expect(resultado.error?.issues.map((issue) => issue.message)).toEqual([
      'Escolha o tipo do ambiente.',
      'Escolha a moeda do ambiente.',
      'Escolha o fuso horário.',
    ]);
  });
});
