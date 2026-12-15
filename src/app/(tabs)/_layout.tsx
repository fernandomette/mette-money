// Abas do template do Expo (Home, Explore, Componentes). Ficam neste grupo `(tabs)` para não
// prenderem as outras rotas do app: as abas "headless" redirecionam para `/` qualquer rota que
// não esteja declarada nelas. O grupo (entre parênteses) não aparece na URL.
// Sai junto com o template no card #19.
import AppTabs from '@/components/app-tabs';

export default function TemplateTabsLayout() {
  return <AppTabs />;
}
