/**
 * Cores do Mette Money. Este é o ÚNICO lugar do app com códigos de cor.
 * Telas e componentes usam os nomes semânticos (`colors.action`, `colors.error`...),
 * nunca o código hexadecimal: assim, trocar a identidade visual é mudar só este arquivo.
 *
 * Paleta da spec (seção 10), proposta visual ainda não aprovada como identidade final.
 * Contraste WCAG AA conferido em `contrast.test.ts`.
 */

/** Paleta base: os valores brutos. Não use direto nas telas; use `themes`. */
export const palette = {
  // Da spec
  greenDark: '#142D27',
  greenAction: '#14634D',
  greenAccent: '#34D399',
  backgroundLight: '#F5F8F6',
  red: '#B42318',
  amber: '#946200',
  // Neutros complementares (proposta desta implementação, derivados do verde escuro)
  white: '#FFFFFF',
  greenGray: '#4A5E58',
  greenGrayBorder: '#6B7F79',
  greenMist: '#E3ECE8',
  greenMistLight: '#EDF2EF',
  greenLine: '#C9D6D0',
} as const;

/** Nomes semânticos: dizem PARA QUE a cor serve, não qual é. */
export type ThemeColors = {
  /** Fundo geral das telas. */
  background: string;
  /** Superfície de cartões, painéis e campos. */
  surface: string;
  /** Superfície discreta (lista, cabeçalho de seção). */
  surfaceMuted: string;
  /** Item selecionado ou ativo. */
  surfaceSelected: string;
  /** Superfície de marca (cabeçalho, menu lateral). Combina com `onBrand` e `accent`. */
  brand: string;
  /** Texto sobre `brand`. */
  onBrand: string;
  /** Texto principal. */
  text: string;
  /** Texto secundário (legendas, detalhes). */
  textSecondary: string;
  /** Botão principal, links e ações. */
  action: string;
  /** Texto e ícones sobre `action`. */
  onAction: string;
  /**
   * Destaque. ATENÇÃO: só sobre `brand` (contraste 7,6). Sobre fundo claro o contraste é 1,8,
   * reprovado até para ícones: não usar como texto, borda ou ícone em fundo claro.
   */
  accent: string;
  /** Erro e valores negativos (sempre acompanhado de texto ou ícone, nunca só a cor). */
  error: string;
  /** Alerta (vencimento próximo, conciliação pendente). */
  warning: string;
  /** Sucesso / confirmado. */
  success: string;
  /** Borda de campos e controles (contraste >= 3 com o fundo). */
  borderStrong: string;
  /** Divisórias decorativas, sem função de identificar controle. */
  border: string;
  /** Contorno de foco do teclado (contraste >= 3 com o fundo). */
  focus: string;
};

const light: ThemeColors = {
  background: palette.backgroundLight,
  surface: palette.white,
  surfaceMuted: palette.greenMistLight,
  surfaceSelected: palette.greenMist,
  brand: palette.greenDark,
  onBrand: palette.white,
  text: palette.greenDark,
  textSecondary: palette.greenGray,
  action: palette.greenAction,
  onAction: palette.white,
  accent: palette.greenAccent,
  error: palette.red,
  warning: palette.amber,
  success: palette.greenAction,
  borderStrong: palette.greenGrayBorder,
  border: palette.greenLine,
  focus: palette.greenAction,
};

/**
 * Temas disponíveis. Hoje só o claro; o tema escuro (futuro, spec seção 10) entra aqui como
 * `dark: ThemeColors`, e `ColorSchemeName` passa a ser 'light' | 'dark'.
 */
export type ColorSchemeName = 'light';

export const themes: Record<ColorSchemeName, ThemeColors> = { light };
