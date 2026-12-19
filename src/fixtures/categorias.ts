/**
 * DADOS FICTÍCIOS — não representam gastos ou orçamentos reais.
 * Categorias de exemplo da Etapa 01 (card #19), das maquetes "Categorias", "Planejamento mensal"
 * e "Cartão principal" (spec, seções 10.2, 10.3 e 10.5). Valores em centavos (`bigint`).
 */
import { money } from '@/domain/money';

import { ambienteFamiliar } from './ambientes';
import type { CategoriaFicticia } from './tipos';

const ambienteId = ambienteFamiliar.id;

export const categoriaApartamento = {
  id: 'ficticio-categoria-apartamento',
  ambienteId,
  nome: 'Apartamento',
  itens: [
    { nome: 'Condomínio', valor: money(48000n, 'BRL'), situacao: 'pago' },
    { nome: 'Energia', valor: money(18000n, 'BRL'), situacao: 'pendente' },
  ],
} as const satisfies CategoriaFicticia;

export const categoriaComidaELimpeza = {
  id: 'ficticio-categoria-comida-e-limpeza',
  ambienteId,
  nome: 'Comida e Limpeza',
  orcamentoMensal: money(120000n, 'BRL'),
} as const satisfies CategoriaFicticia;

export const categoriaEmpresarial = {
  id: 'ficticio-categoria-empresarial-mei',
  ambienteId,
  nome: 'Empresarial / MEI',
} as const satisfies CategoriaFicticia;

export const categoriaCombustivel = {
  id: 'ficticio-categoria-combustivel',
  ambienteId,
  nome: 'Combustível',
} as const satisfies CategoriaFicticia;

export const categoriaFarmacia = {
  id: 'ficticio-categoria-farmacia',
  ambienteId,
  nome: 'Farmácia',
} as const satisfies CategoriaFicticia;

export const categoriaOutros = {
  id: 'ficticio-categoria-outros',
  ambienteId,
  nome: 'Outros',
} as const satisfies CategoriaFicticia;

export const categoriasFicticias: readonly CategoriaFicticia[] = [
  categoriaApartamento,
  categoriaComidaELimpeza,
  categoriaEmpresarial,
  categoriaCombustivel,
  categoriaFarmacia,
  categoriaOutros,
];
