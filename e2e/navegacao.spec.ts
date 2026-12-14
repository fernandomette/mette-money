// Testes E2E iniciais: garantem que o app abre e navega no navegador, em celular e desktop.
// As telas ainda são as do template do Expo; o card de navegação principal (#16)
// substitui estes testes pelos das abas Início, Mensal, Lançar, Cartões e Contas.
import { expect, test } from '@playwright/test';

test('abre a página inicial sem erros no console', async ({ page }) => {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });

  await page.goto('/');

  await expect(page.getByText('Welcome to Expo')).toBeVisible();
  expect(erros).toEqual([]);
});

test('navega para outra aba clicando', async ({ page }) => {
  await page.goto('/');

  await page.getByText('Explore', { exact: true }).first().click();

  await expect(page).toHaveURL(/\/explore$/);
});

test('navega pelo teclado (Tab e Enter)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Teclado físico só faz sentido no desktop.');
  await page.goto('/');

  // Texto do elemento que está com o foco do teclado.
  const textoFocado = () =>
    page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');

  // Tab até a aba Explore (no máximo 10 vezes) e confirma o foco antes do Enter.
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab');
    if ((await textoFocado()) === 'Explore') break;
  }
  expect(await textoFocado()).toBe('Explore');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/explore$/);
});
