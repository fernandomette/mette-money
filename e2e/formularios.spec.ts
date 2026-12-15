// Formulário com validação e diálogo de confirmação (card #12), na vitrine /componentes.
// Complementa os testes de componente (jsdom) com o navegador de verdade: foco, Escape e modal.
import { expect, test } from '@playwright/test';

test('envio inválido mostra o resumo de erros e marca os campos', async ({ page }) => {
  await page.goto('/componentes');

  await page.getByRole('button', { name: 'Salvar despesa' }).click();

  const alerta = page.getByRole('alert').filter({ hasText: 'Corrija 2 campos' });
  await expect(alerta).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Descrição' })).toHaveAttribute('aria-invalid', 'true');

  await page.getByRole('textbox', { name: 'Descrição' }).fill('Energia');
  await page.getByRole('textbox', { name: 'Valor (R$)' }).fill('1.234,56');
  await page.getByRole('button', { name: 'Salvar despesa' }).click();

  await expect(page.getByRole('status').filter({ hasText: 'Lançamento salvo' })).toContainText(
    'Energia: R$ 1.234,56 (123456 centavos).',
  );
});

// Roda também no celular: há quem use teclado físico/Bluetooth no telefone.
test('ação irreversível pede confirmação; Escape cancela e devolve o foco', async ({ page }) => {
  await page.goto('/componentes');

  const abrir = page.getByRole('button', { name: 'Excluir lançamento' });
  await abrir.focus();
  await page.keyboard.press('Enter');

  const dialogo = page.getByRole('dialog', { name: 'Excluir o lançamento Energia?' });
  await expect(dialogo).toBeVisible();
  // Busca dentro do diálogo: a vitrine tem outro "Cancelar" na seção de botões.
  await expect(dialogo.getByRole('button', { name: 'Cancelar' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
  await expect(abrir).toBeFocused();
  await expect(page.getByText('Última ação: Excluir lançamento (cancelado)')).toBeVisible();
});

test('confirmar no diálogo executa a ação', async ({ page }) => {
  await page.goto('/componentes');

  await page.getByRole('button', { name: 'Excluir lançamento' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir', exact: true }).click();

  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByText('Última ação: Excluir lançamento (confirmado)')).toBeVisible();
});
