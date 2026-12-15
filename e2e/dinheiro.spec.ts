// E2E do campo de moeda (card #11), na vitrine /componentes.
// Confere no navegador de verdade que os dígitos viram centavos exatos e que trocar a moeda limpa o valor.
import { expect, test } from '@playwright/test';

test('campo de moeda transforma dígitos em centavos', async ({ page }) => {
  await page.goto('/componentes');

  const valor = page.getByRole('textbox', { name: 'Valor', exact: true });
  await valor.click();
  await valor.pressSequentially('123456');

  await expect(valor).toHaveValue('R$ 1.234,56');
  await expect(page.getByText('Guardado como: 123456 centavos (BRL)')).toBeVisible();

  await valor.press('Backspace');
  await expect(valor).toHaveValue('R$ 123,45');
});

test('valor negativo e troca de moeda', async ({ page }) => {
  await page.goto('/componentes');

  const valor = page.getByRole('textbox', { name: 'Valor', exact: true });
  await valor.click();
  await valor.pressSequentially('-990');
  await expect(valor).toHaveValue('-R$ 9,90');
  await expect(page.getByText('Guardado como: -990 centavos (BRL)')).toBeVisible();

  await page.getByRole('button', { name: /Moeda/ }).click();
  await page.getByRole('radio', { name: /Dólar americano/ }).click();

  await expect(page.getByText('Guardado como: vazio')).toBeVisible();
  await valor.click();
  await valor.pressSequentially('5');
  await expect(valor).toHaveValue('US$ 0,05');
});
