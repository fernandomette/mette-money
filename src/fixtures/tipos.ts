/**
 * DADOS FICTÍCIOS — não representam pessoas, contas, cartões ou valores reais.
 * Tipos das fixtures da Etapa 01 (card #19). São tipos só de exemplo, para as telas de maquete:
 * o modelo real de contas, cartões e categorias nasce na Etapa 03, em `src/domain`.
 * Todo id começa com `ficticio-` (o teste `fixtures.test.ts` confere).
 */
import type { CurrencyCode, Money } from '@/domain/money';

/** Id de fixture: sempre com o prefixo `ficticio-`, para ninguém confundir com dado real. */
export type IdFicticio = `ficticio-${string}`;

/** Data de negócio no formato ISO (AAAA-MM-DD), sem horário. O teste confere o formato. */
export type DataIso = string;

export type PapelNoAmbiente = 'proprietario' | 'membro';

export type UsuarioFicticio = {
  readonly id: IdFicticio;
  readonly nome: string;
  /** Sempre no domínio reservado `exemplo.com`. */
  readonly email: string;
};

export type AmbienteFicticio = {
  readonly id: IdFicticio;
  readonly nome: string;
  readonly tipo: 'familiar' | 'empresarial';
  readonly moeda: CurrencyCode;
  readonly fusoHorario: string;
  readonly situacao: 'ativo' | 'inativo';
  readonly membros: readonly { readonly usuarioId: IdFicticio; readonly papel: PapelNoAmbiente }[];
};

export type ContaFicticia = {
  readonly id: IdFicticio;
  readonly ambienteId: IdFicticio;
  readonly instituicao: string;
  readonly nome: string;
  readonly titular: 'individual' | 'compartilhado';
  readonly tipo: 'corrente' | 'investimento';
  readonly saldoInicial: Money;
  readonly dataSaldoInicial: DataIso;
  /** Entra no "Saldo disponível". Investimentos ficam de fora. */
  readonly incluirNoDisponivel: boolean;
  /** Valor escondido na tela até o usuário tocar para revelar (não é permissão de privacidade). */
  readonly ocultoPorPadrao: boolean;
};

export type CategoriaFicticia = {
  readonly id: IdFicticio;
  readonly ambienteId: IdFicticio;
  readonly nome: string;
  /** Orçamento mensal, quando a categoria tem um. */
  readonly orcamentoMensal?: Money;
  /** Contas fixas da categoria no mês (ex.: condomínio, energia). */
  readonly itens?: readonly {
    readonly nome: string;
    readonly valor: Money;
    readonly situacao: 'pago' | 'pendente';
  }[];
};

/** Grupo de faturamento: uma fatura que junta um ou mais cartões do mesmo banco/titular. */
export type GrupoDeFaturamentoFicticio = {
  readonly id: IdFicticio;
  readonly ambienteId: IdFicticio;
  readonly instituicao: string;
  readonly titular: string;
  readonly nome: string;
  readonly vencimento: DataIso;
};

export type CartaoFicticio = {
  readonly id: IdFicticio;
  readonly grupoId: IdFicticio;
  readonly nome: string;
  readonly tipo: 'fisico' | 'virtual';
  /** Total pendente no ciclo atual da fatura. */
  readonly pendenteNoCiclo: Money;
  /** Detalhe do pendente por categoria, quando a maquete mostra (a soma bate com o total). */
  readonly gastosPorCategoria?: readonly { readonly categoriaId: IdFicticio; readonly valor: Money }[];
};
