/**
 * DADOS FICTÍCIOS — não representam pessoas, ambientes ou valores reais.
 * Ambientes e usuários de exemplo da Etapa 01 (card #19), tirados das maquetes da spec (seções
 * 10.1 e 10.5). E-mails sempre em `exemplo.com`, domínio reservado para exemplos.
 * Saem dos fluxos protegidos na Etapa 02 (roadmap, seção 3, item 6).
 */
import type { AmbienteFicticio, UsuarioFicticio } from './tipos';

export const usuarioA = {
  id: 'ficticio-usuario-a',
  nome: 'Usuário A',
  email: 'usuario.a@exemplo.com',
} as const satisfies UsuarioFicticio;

export const usuarioB = {
  id: 'ficticio-usuario-b',
  nome: 'Usuário B',
  email: 'usuario.b@exemplo.com',
} as const satisfies UsuarioFicticio;

export const usuariosFicticios: readonly UsuarioFicticio[] = [usuarioA, usuarioB];

/** Ambiente onde estão as contas, cartões e categorias de exemplo. Usuário A é o proprietário. */
export const ambienteFamiliar = {
  id: 'ficticio-ambiente-familiar',
  nome: 'Financeiro familiar',
  tipo: 'familiar',
  moeda: 'BRL',
  fusoHorario: 'America/Sao_Paulo',
  situacao: 'ativo',
  membros: [
    { usuarioId: usuarioA.id, papel: 'proprietario' },
    { usuarioId: usuarioB.id, papel: 'membro' },
  ],
} as const satisfies AmbienteFicticio;

/** Segundo ambiente, sem dados: serve para mostrar que dados de um ambiente nunca vazam para outro. */
export const outroAmbiente = {
  id: 'ficticio-ambiente-outro',
  nome: 'Outro ambiente',
  tipo: 'familiar',
  moeda: 'BRL',
  fusoHorario: 'America/Sao_Paulo',
  situacao: 'ativo',
  membros: [{ usuarioId: usuarioA.id, papel: 'membro' }],
} as const satisfies AmbienteFicticio;

export const ambientesFicticios: readonly AmbienteFicticio[] = [ambienteFamiliar, outroAmbiente];
