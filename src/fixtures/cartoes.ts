/**
 * DADOS FICTÍCIOS — não representam cartões, titulares ou faturas reais.
 * Cartões de exemplo da Etapa 01 (card #19), da maquete "Cartões" (spec, seção 10.3).
 * Os nomes de banco seguem as maquetes da spec; nenhum número de cartão é guardado (nem os
 * últimos quatro dígitos). Valores em centavos (`bigint`).
 */
import { money } from '@/domain/money';

import { ambienteFamiliar } from './ambientes';
import {
  categoriaCombustivel,
  categoriaComidaELimpeza,
  categoriaFarmacia,
  categoriaOutros,
} from './categorias';
import type { CartaoFicticio, GrupoDeFaturamentoFicticio } from './tipos';

const ambienteId = ambienteFamiliar.id;

export const grupoRevolut = {
  id: 'ficticio-grupo-revolut-titular-a',
  ambienteId,
  instituicao: 'Revolut',
  titular: 'Titular A',
  nome: 'Fatura principal',
  vencimento: '2026-12-20',
} as const satisfies GrupoDeFaturamentoFicticio;

export const grupoC6 = {
  id: 'ficticio-grupo-c6-titular-a',
  ambienteId,
  instituicao: 'C6',
  titular: 'Titular A',
  nome: 'Fatura C6',
  vencimento: '2026-12-10',
} as const satisfies GrupoDeFaturamentoFicticio;

export const gruposDeFaturamentoFicticios: readonly GrupoDeFaturamentoFicticio[] = [grupoRevolut, grupoC6];

export const cartoesFicticios: readonly CartaoFicticio[] = [
  {
    id: 'ficticio-cartao-revolut-principal',
    grupoId: grupoRevolut.id,
    nome: 'Principal',
    tipo: 'fisico',
    pendenteNoCiclo: money(72000n, 'BRL'),
    gastosPorCategoria: [
      { categoriaId: categoriaComidaELimpeza.id, valor: money(45000n, 'BRL') },
      { categoriaId: categoriaCombustivel.id, valor: money(18000n, 'BRL') },
      { categoriaId: categoriaFarmacia.id, valor: money(9000n, 'BRL') },
      { categoriaId: categoriaOutros.id, valor: money(0n, 'BRL') },
    ],
  },
  {
    id: 'ficticio-cartao-revolut-compras-online',
    grupoId: grupoRevolut.id,
    nome: 'Compras online',
    tipo: 'virtual',
    pendenteNoCiclo: money(45000n, 'BRL'),
  },
  {
    id: 'ficticio-cartao-revolut-adicional-01',
    grupoId: grupoRevolut.id,
    nome: 'Adicional 01',
    tipo: 'fisico',
    pendenteNoCiclo: money(80000n, 'BRL'),
  },
  {
    id: 'ficticio-cartao-revolut-adicional-02',
    grupoId: grupoRevolut.id,
    nome: 'Adicional 02',
    tipo: 'fisico',
    pendenteNoCiclo: money(23000n, 'BRL'),
  },
  {
    id: 'ficticio-cartao-c6-principal',
    grupoId: grupoC6.id,
    nome: 'Principal',
    tipo: 'fisico',
    pendenteNoCiclo: money(53000n, 'BRL'),
  },
];
