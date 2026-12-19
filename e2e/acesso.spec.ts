// Telas de acesso (card #14): /login, /recover, /invite e /verify, em celular e desktop.
// Só fluxo visual com dados fictícios (Etapa 01): nada de autenticação de verdade.
import { expect, test, type Page } from '@playwright/test';

/** As telas de acesso não têm barra de abas nem dados financeiros. */
async function semBarraDeAbas(page: Page) {
  await expect(page.getByText('Componentes', { exact: true })).toHaveCount(0);
  await expect(page.getByText(/R\$/)).toHaveCount(0);
}

test.describe('/login', () => {
  test('abre sem barra de abas e sem erros no console', async ({ page }) => {
    const erros: string[] = [];
    page.on('pageerror', (erro) => erros.push(erro.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') erros.push(msg.text());
    });

    await page.goto('/login');

    await expect(page.getByRole('heading', { level: 1, name: 'Entrar' })).toBeVisible();
    await semBarraDeAbas(page);
    expect(erros).toEqual([]);
  });

  test('entrar leva à verificação de dispositivo, que leva à escolha de ambiente', async ({ page }) => {
    await page.goto('/login');

    await page.getByRole('textbox', { name: 'E-mail' }).fill('pessoa@exemplo.com');
    await page.getByRole('textbox', { name: 'Senha' }).fill('qualquer-senha');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL(/\/verify$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Novo dispositivo' })).toBeVisible();
    await page.getByRole('textbox', { name: 'Código de segurança' }).fill('123456');
    await page.getByRole('button', { name: 'Validar acesso' }).click();

    await expect(page).toHaveURL(/\/workspaces$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Escolher ambiente' })).toBeVisible();
  });

  test('envio vazio mostra o resumo de erros', async ({ page }) => {
    await page.goto('/login');

    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.getByRole('alert').filter({ hasText: 'Corrija 2 campos' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'E-mail' })).toHaveAttribute('aria-invalid', 'true');
  });

  test('usuário inativo vê o aviso de bloqueio', async ({ page }) => {
    await page.goto('/login');

    await page.getByRole('textbox', { name: 'E-mail' }).fill('inativo@exemplo.com');
    await page.getByRole('textbox', { name: 'Senha' }).fill('qualquer-senha');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.getByRole('alert').filter({ hasText: 'Acesso temporariamente bloqueado' })).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('sessão expirada pela URL mostra o aviso', async ({ page }) => {
    await page.goto('/login?estado=sessao-expirada');

    await expect(page.getByRole('alert').filter({ hasText: 'Sua sessão expirou' })).toBeVisible();
  });

  // Roda também no celular: há quem use teclado físico/Bluetooth no telefone.
  test('pelo teclado, o link "Esqueci minha senha" abre a recuperação', async ({ page }) => {
    await page.goto('/login');

    const link = page.getByRole('link', { name: 'Esqueci minha senha' });
    await link.focus();
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/recover$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Recuperar senha' })).toBeVisible();
  });
});

test.describe('/recover', () => {
  test('pedido de link mostra a resposta neutra', async ({ page }) => {
    await page.goto('/recover');
    await semBarraDeAbas(page);

    await page.getByRole('textbox', { name: 'E-mail' }).fill('alguem@exemplo.com');
    await page.getByRole('button', { name: 'Enviar link' }).click();

    await expect(page.getByRole('status').filter({ hasText: 'Se houver uma conta com esse e-mail' })).toBeVisible();
  });

  test('link expirado oferece pedir um novo', async ({ page }) => {
    await page.goto('/recover?estado=expirado');

    await expect(page.getByRole('alert').filter({ hasText: 'Link expirado' })).toBeVisible();
    await page.getByRole('button', { name: 'Pedir novo link' }).click();
    await expect(page.getByRole('textbox', { name: 'E-mail' })).toBeVisible();
  });

  test('link inválido mostra o erro', async ({ page }) => {
    await page.goto('/recover?estado=invalido');

    await expect(page.getByRole('alert').filter({ hasText: 'Link inválido' })).toBeVisible();
  });

  test('senha nova volta ao login com o aviso de sucesso', async ({ page }) => {
    await page.goto('/recover?estado=nova-senha');

    await page.getByRole('textbox', { name: 'Senha nova', exact: true }).fill('senha-longa');
    await page.getByRole('textbox', { name: 'Repita a senha nova' }).fill('senha-longa');
    await page.getByRole('button', { name: 'Salvar senha nova' }).click();

    await expect(page).toHaveURL(/\/login\?estado=senha-redefinida$/);
    await expect(page.getByRole('status').filter({ hasText: 'Senha redefinida' })).toBeVisible();
  });
});

test.describe('/invite', () => {
  test('aceitar o convite segue para a verificação', async ({ page }) => {
    await page.goto('/invite');
    await semBarraDeAbas(page);

    await expect(page.getByTestId('resumo-convite')).toContainText('Financeiro familiar');
    await page.getByRole('textbox', { name: 'Senha', exact: true }).fill('senha-longa');
    await page.getByRole('textbox', { name: 'Repita a senha' }).fill('senha-longa');
    await page.getByRole('button', { name: 'Aceitar convite' }).click();

    await expect(page).toHaveURL(/\/verify$/);
  });

  test('senhas diferentes marcam a confirmação', async ({ page }) => {
    await page.goto('/invite');

    await page.getByRole('textbox', { name: 'Senha', exact: true }).fill('senha-longa');
    await page.getByRole('textbox', { name: 'Repita a senha' }).fill('outra-senha');
    await page.getByRole('button', { name: 'Aceitar convite' }).click();

    await expect(page.getByRole('textbox', { name: 'Repita a senha' })).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Erro: As senhas não são iguais.')).toBeVisible();
  });

  test('convite expirado não mostra o formulário', async ({ page }) => {
    await page.goto('/invite?estado=expirado');

    await expect(page.getByRole('alert').filter({ hasText: 'Convite expirado' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Aceitar convite' })).toHaveCount(0);
  });

  test('convite inválido leva ao login', async ({ page }) => {
    await page.goto('/invite?estado=invalido');

    await expect(page.getByRole('alert').filter({ hasText: 'Convite inválido' })).toBeVisible();
    await page.getByRole('link', { name: 'Ir para o login' }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe('/verify', () => {
  test('código incorreto mostra o erro e fica na tela', async ({ page }) => {
    await page.goto('/verify');
    await semBarraDeAbas(page);

    await page.getByRole('textbox', { name: 'Código de segurança' }).fill('000000');
    await page.getByRole('button', { name: 'Validar acesso' }).click();

    await expect(page.getByRole('alert').filter({ hasText: 'Código incorreto' })).toBeVisible();
    await expect(page).toHaveURL(/\/verify$/);
  });

  test('código expirado pela URL pede reenvio', async ({ page }) => {
    await page.goto('/verify?estado=expirado');

    await expect(page.getByRole('alert').filter({ hasText: 'Código expirado' })).toBeVisible();
  });

  test('reenviar confirma e bloqueia o botão durante a espera', async ({ page }) => {
    await page.goto('/verify');

    await page.getByRole('button', { name: 'Reenviar código' }).click();

    await expect(page.getByRole('status').filter({ hasText: 'Código reenviado' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reenviar código' })).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByText(/Você pode pedir outro código em \d+ s\./)).toBeVisible();
  });
});
