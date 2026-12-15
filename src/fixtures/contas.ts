/**
 * DADOS FICTÍCIOS — não representam bancos, contas ou saldos reais.
 * Contas de exemplo da Etapa 01 (card #19), da maquete "Minhas contas" (spec, seção 10.4):
 * Banco A, B e C com R$ 300,00 cada, o mesmo ponto de partida do exemplo de conciliação (seção 6).
 * Valores em centavos (`bigint`): R$ 300,00 = 30000n.
 */
import { money } from '@/domain/money';

import { ambienteFamiliar } from './ambientes';
import type { ContaFicticia } from './tipos';

const ambienteId = ambienteFamiliar.id;

export const contasFicticias: readonly ContaFicticia[] = [
  {
    id: 'ficticio-conta-banco-a',
    ambienteId,
    instituicao: 'Banco A',
    nome: 'Corrente',
    titular: 'individual',
    tipo: 'corrente',
    saldoInicial: money(30000n, 'BRL'),
    dataSaldoInicial: '2026-12-01',
    incluirNoDisponivel: true,
    ocultoPorPadrao: false,
  },
  {
    id: 'ficticio-conta-banco-b',
    ambienteId,
    instituicao: 'Banco B',
    nome: 'Corrente',
    titular: 'individual',
    tipo: 'corrente',
    saldoInicial: money(30000n, 'BRL'),
    dataSaldoInicial: '2026-12-01',
    incluirNoDisponivel: true,
    ocultoPorPadrao: false,
  },
  {
    id: 'ficticio-conta-banco-c',
    ambienteId,
    instituicao: 'Banco C',
    nome: 'Corrente',
    titular: 'compartilhado',
    tipo: 'corrente',
    saldoInicial: money(30000n, 'BRL'),
    dataSaldoInicial: '2026-12-01',
    incluirNoDisponivel: true,
    ocultoPorPadrao: false,
  },
  {
    // Investimentos ficam fora do disponível e ocultos por padrão (spec, seção 6).
    id: 'ficticio-conta-investimentos',
    ambienteId,
    instituicao: 'Banco A',
    nome: 'Reservas e aplicações',
    titular: 'individual',
    tipo: 'investimento',
    saldoInicial: money(100000n, 'BRL'),
    dataSaldoInicial: '2026-12-01',
    incluirNoDisponivel: false,
    ocultoPorPadrao: true,
  },
];
