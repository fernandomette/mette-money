// Estados de tela (card #13) na vitrine, em celular e desktop: cada estado aparece com o
// papel certo para o leitor de tela, e dados de outro ambiente nunca ficam na tela.
import { expect, test, type Page } from '@playwright/test';

async function escolher(page: Page, campo: string, opcao: string) {
  await page.getByRole('button', { name: new RegExp(`^${campo}: `) }).click();
  await page.getByRole('radio', { name: opcao }).click();
  await expect(page.getByRole('button', { name: `${campo}: ${opcao}` })).toBeVisible();
}

test('mostra cada estado com título e papel certo', async ({ page }) => {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  await page.goto('/componentes');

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
    await escolher(page, 'Estado da tela', caso.opcao);
    await expect(page.getByRole(caso.papel)).toContainText(caso.titulo);
    await expect(page.getByRole('group', { name: 'Saldo do ambiente' })).toHaveCount(0);
  }
  expect(erros).toEqual([]);
});

test('ao trocar de ambiente, os dados do anterior saem da tela', async ({ page }) => {
  await page.goto('/componentes');

  const saldo = page.getByRole('group', { name: 'Saldo do ambiente' });
  await expect(saldo).toContainText('R$ 8.450,00');

  await escolher(page, 'Ambiente', 'Outro ambiente');
  await expect(saldo).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('Carregando');

  await escolher(page, 'Ambiente', 'Financeiro familiar');
  await expect(saldo).toContainText('R$ 8.450,00');
});

test('ação do estado funciona pelo teclado', async ({ page }) => {
  await page.goto('/componentes');
  await escolher(page, 'Estado da tela', 'Sem conexão');

  const tentar = page.getByRole('button', { name: 'Tentar de novo' });
  await tentar.focus();
  await expect(tentar).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Última ação: Tentar de novo')).toBeAttached();
});
