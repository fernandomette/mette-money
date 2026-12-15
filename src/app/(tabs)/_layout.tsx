import AppTabs from '@/components/app-tabs';

/**
 * Grupo `(tabs)`: telas com a barra de abas (hoje as do template e a vitrine /componentes).
 * O nome entre parênteses organiza os arquivos, mas não entra na URL: `/explore` continua `/explore`.
 * A barra de abas fica só aqui. Rotas de outros grupos (ex.: `(ambientes)`) não passam por ela,
 * então não são redirecionadas para `/` pelas abas do template.
 */
export default function TabsLayout() {
  return <AppTabs />;
}
