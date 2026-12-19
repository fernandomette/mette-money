// Garante que as fixtures (card #19) continuam claramente fictícias e coerentes entre si.
import { describe, expect, it } from 'vitest';

import { money, sum } from '@/domain/money';

import {
  ambienteFamiliar,
  ambientesFicticios,
  cartoesFicticios,
  categoriasFicticias,
  contasFicticias,
  grupoC6,
  grupoRevolut,
  gruposDeFaturamentoFicticios,
  outroAmbiente,
  saldoDisponivelFicticio,
  totalDaFaturaFicticia,
  usuariosFicticios,
} from '.';

const todosOsIds = [
  ...usuariosFicticios.map((item) => item.id),
  ...ambientesFicticios.map((item) => item.id),
  ...contasFicticias.map((item) => item.id),
  ...categoriasFicticias.map((item) => item.id),
  ...gruposDeFaturamentoFicticios.map((item) => item.id),
  ...cartoesFicticios.map((item) => item.id),
];

describe('fixtures fictícias', () => {
  it('todo id começa com "ficticio-" e nenhum se repete', () => {
    for (const id of todosOsIds) expect(id).toMatch(/^ficticio-[a-z0-9-]+$/);
    expect(new Set(todosOsIds).size).toBe(todosOsIds.length);
  });

  it('todo e-mail usa o domínio reservado exemplo.com', () => {
    for (const usuario of usuariosFicticios) expect(usuario.email).toMatch(/^[a-z0-9.]+@exemplo\.com$/);
  });

  it('nenhum texto das fixtures contém e-mail fora de exemplo.com nem sequência longa de dígitos', () => {
    // Pega número de cartão, conta ou documento que alguém cole por engano.
    const texto = JSON.stringify(
      [usuariosFicticios, ambientesFicticios, contasFicticias, categoriasFicticias, gruposDeFaturamentoFicticios, cartoesFicticios],
      (_chave, valor: unknown) => (typeof valor === 'bigint' ? valor.toString() : valor),
    );
    const emails = texto.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? [];
    for (const email of emails) expect(email).toMatch(/@exemplo\.com$/);
    const semValores = texto.replace(/"amount":"-?\d+"/g, '');
    expect(semValores).not.toMatch(/\d{7,}/);
  });

  it('datas no formato AAAA-MM-DD', () => {
    const datas = [
      ...contasFicticias.map((conta) => conta.dataSaldoInicial),
      ...gruposDeFaturamentoFicticios.map((grupo) => grupo.vencimento),
    ];
    for (const data of datas) expect(data).toMatch(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
  });

  it('toda referência aponta para um item que existe', () => {
    const ambientes = new Set(ambientesFicticios.map((item) => item.id));
    const usuarios = new Set(usuariosFicticios.map((item) => item.id));
    const categorias = new Set(categoriasFicticias.map((item) => item.id));
    const grupos = new Set(gruposDeFaturamentoFicticios.map((item) => item.id));

    for (const ambiente of ambientesFicticios) {
      for (const membro of ambiente.membros) expect(usuarios.has(membro.usuarioId)).toBe(true);
    }
    for (const item of [...contasFicticias, ...categoriasFicticias, ...gruposDeFaturamentoFicticios]) {
      expect(ambientes.has(item.ambienteId)).toBe(true);
    }
    for (const cartao of cartoesFicticios) {
      expect(grupos.has(cartao.grupoId)).toBe(true);
      for (const gasto of cartao.gastosPorCategoria ?? []) expect(categorias.has(gasto.categoriaId)).toBe(true);
    }
  });

  it('todos os valores estão em reais (BRL)', () => {
    const valores = [
      ...contasFicticias.map((conta) => conta.saldoInicial),
      ...cartoesFicticios.flatMap((cartao) => [cartao.pendenteNoCiclo, ...(cartao.gastosPorCategoria ?? []).map((g) => g.valor)]),
      ...categoriasFicticias.flatMap((categoria) => [
        ...(categoria.orcamentoMensal ? [categoria.orcamentoMensal] : []),
        ...(categoria.itens ?? []).map((item) => item.valor),
      ]),
    ];
    for (const valor of valores) expect(valor.currency).toBe('BRL');
  });

  it('gastos por categoria de cada cartão somam o pendente do cartão', () => {
    for (const cartao of cartoesFicticios) {
      if (!cartao.gastosPorCategoria) continue;
      expect(sum(cartao.gastosPorCategoria.map((gasto) => gasto.valor), 'BRL')).toEqual(cartao.pendenteNoCiclo);
    }
  });

  it('totais batem com as maquetes da spec', () => {
    // Em centavos: R$ 900,00 (Banco A + B + C), fatura Revolut R$ 2.200,00 e fatura C6 R$ 530,00.
    expect(saldoDisponivelFicticio(ambienteFamiliar.id)).toEqual(money(90000n, 'BRL'));
    expect(totalDaFaturaFicticia(grupoRevolut.id)).toEqual(money(220000n, 'BRL'));
    expect(totalDaFaturaFicticia(grupoC6.id)).toEqual(money(53000n, 'BRL'));
  });

  it('o outro ambiente não tem contas, categorias nem cartões', () => {
    expect(saldoDisponivelFicticio(outroAmbiente.id).amount).toBe(0n);
    expect(contasFicticias.some((conta) => conta.ambienteId === outroAmbiente.id)).toBe(false);
    expect(categoriasFicticias.some((categoria) => categoria.ambienteId === outroAmbiente.id)).toBe(false);
    expect(gruposDeFaturamentoFicticios.some((grupo) => grupo.ambienteId === outroAmbiente.id)).toBe(false);
  });
});
