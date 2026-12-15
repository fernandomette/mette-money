// Estados de tela (card #13) na vitrine, em celular e desktop: cada estado aparece com o
// papel certo para o leitor de tela, e dados de outro ambiente nunca ficam na tela.
// As buscas ficam dentro da seção "Estados de tela", porque a vitrine tem outros alertas
// (card #12) com os mesmos papéis `alert` e `status`.
import { expect, test, type Locator, type Page } from '@playwright/test';

function secaoEstados(page: Page) {
  return page.getByTestId('secao-estados-de-tela');
}

async function escolher(secao: Locator, campo: string, opcao: string) {
  await secao.getByRole('button', { name: new RegExp(`^${campo}: `) }).click();
  await secao.getByRole('radio', { name: opcao, exact: true }).click();
  await expect(secao.getByRole('button', { name: `${campo}: ${opcao}` })).toBeVisible();
}

test('mostra cada estado com título e papel certo', async ({ page }) => {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  await page.goto('/componentes');
  const secao = secaoEstados(page);

  const casos = [
    { opcao: 'Carregando', papel: 'status', titulo: 'Carregando' },
    { opcao: 'Vazio', papel: 'status', titulo: 'Nenhuma despesa em dezembro' },
    { opcao: 'Erro', papel: 'alert', titulo: 'Não foi possível carregar' },
    { opcao: 'Sem conexão', papel: 'alert', titulo: 'Sem conexão' },
    { opcao: 'Conflito de versão', papel: 'alert', titulo: 'Registro alterado por outra pessoa' },
    { opcao: 'Sem acesso', papel: 'alert', titulo: 'Sem acesso' },
    { opcao: 'Sucesso', papel: 'status', titulo: 'Tudo certo' },
  ] as const;

  for (const caso of casos) {
    await escolher(secao, 'Estado da tela', caso.opcao);
    await expect(secao.getByRole(caso.papel)).toContainText(caso.titulo);
    await expect(secao.getByRole('group', { name: 'Saldo do ambiente' })).toHaveCount(0);
  }
  expect(erros).toEqual([]);
});

test('ao trocar de ambiente, os dados do anterior saem da tela', async ({ page }) => {
  await page.goto('/componentes');
  const secao = secaoEstados(page);

  const saldo = secao.getByRole('group', { name: 'Saldo do ambiente' });
  await expect(saldo).toContainText('R$ 8.450,00');

  await escolher(secao, 'Ambiente', 'Outro ambiente');
  await expect(saldo).toHaveCount(0);
  await expect(secao.getByRole('status')).toContainText('Carregando');

  await escolher(secao, 'Ambiente', 'Financeiro familiar');
  await expect(saldo).toContainText('R$ 8.450,00');
});

test('ação do estado funciona pelo teclado', async ({ page }) => {
  await page.goto('/componentes');
  const secao = secaoEstados(page);
  await escolher(secao, 'Estado da tela', 'Sem conexão');

  const tentar = secao.getByRole('button', { name: 'Tentar de novo' });
  await tentar.focus();
  await expect(tentar).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Última ação: Tentar de novo')).toBeAttached();
});
