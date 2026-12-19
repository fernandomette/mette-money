/**
 * DADOS FICTÍCIOS das telas de acesso (card #14, Etapa 01).
 *
 * Nada aqui é autenticação de verdade: não há usuário, senha ou código guardado em lugar nenhum.
 * São só valores combinados para mostrar cada estado visual das telas ao digitar.
 * Na Etapa 02 este arquivo some e as telas passam a falar com o Supabase.
 */

/** E-mail que simula "usuário inativo" no login. */
export const emailInativo = 'inativo@exemplo.com';

/** E-mail que simula "e-mail ou senha incorretos" no login. */
export const emailCredenciaisInvalidas = 'invalido@exemplo.com';

/** Código que simula "código incorreto" na verificação. */
export const codigoInvalido = '000000';

/** Código que simula "código expirado" na verificação. */
export const codigoExpirado = '111111';

/** E-mail mascarado mostrado na verificação (nunca o e-mail completo). */
export const emailMascarado = 'u•••••@exemplo.com';

/** Convite fictício mostrado em /invite. */
export const conviteFicticio = {
  ambiente: 'Financeiro familiar',
  email: 'usuario@exemplo.com',
  papel: 'Membro',
  validoAte: '22/12/2026',
} as const;

/** Segundos de espera antes de poder pedir outro código. */
export const esperaReenvioSegundos = 30;
