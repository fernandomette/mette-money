// Telas de ambientes e acesso inativo (card #15), em celular e desktop.
// Os cenários são DADOS FICTÍCIOS escolhidos pela URL (`?cenario=`), ver src/fixtures/workspaces.ts.
import { expect, test, type Page } from '@playwright/test';

/** Guarda erros de página e de console, para conferir no fim de cada teste. */
function vigiarErros(page: Page) {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

async function escolher(page: Page, campo: string, opcao: string) {
  await page.getByRole('button', { name: new RegExp(`^${campo}: `) }).click();
  await page.getByRole('radio', { name: opcao, exact: true }).click();
  await expect(page.getByRole('button', { name: `${campo}: ${opcao}` })).toBeVisible();
}

const titulo = (page: Page, nome: string) => page.getByRole('heading', { level: 1, name: nome });

test.describe('/workspaces', () => {
  test('vários vínculos: lista só os ativos, com papel e status em texto', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto('/workspaces');

    await expect(titulo(page, 'Escolher ambiente')).toBeVisible();
    await expect(page.getByText('Você tem acesso a 3 ambientes. Escolha em qual quer entrar.')).toBeVisible();
    const lista = page.getByRole('group', { name: 'Seus ambientes' });
    await expect(lista.getByRole('button')).toHaveCount(3);
    await expect(lista.getByRole('button', { name: 'Financeiro familiar, Proprietário, Ativo' })).toBeVisible();
    await expect(lista.getByRole('button', { name: 'Casa de praia, Administrador, Ativo' })).toBeVisible();
    await expect(lista.getByRole('button', { name: 'Outro ambiente, Membro, Ativo' })).toBeVisible();
    // Vínculo inativado não aparece: a lista mostra só vínculos permitidos.
    await expect(page.getByText('Ambiente antigo')).toHaveCount(0);
    // Sem barra de abas nesta tela.
    await expect(page.getByText('Explore', { exact: true })).toHaveCount(0);
    expect(erros).toEqual([]);
  });

  test('escolher um ambiente entra no app', async ({ page }) => {
    await page.goto('/workspaces');
    await page.getByRole('button', { name: /^Casa de praia/ }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('escolhe pelo teclado (Tab e Enter)', async ({ page }) => {
    await page.goto('/workspaces');
    const alvo = page.getByRole('button', { name: /^Outro ambiente/ });
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      if (await alvo.evaluate((el) => el === document.activeElement)) break;
    }
    await expect(alvo).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/$/);
  });

  test('um vínculo: entra direto; com ?trocar=1 mostra a lista', async ({ page }) => {
    await page.goto('/workspaces?cenario=um');
    await expect(page).toHaveURL(/\/$/);

    await page.goto('/workspaces?cenario=um&trocar=1');
    await expect(page.getByText('Você tem acesso a 1 ambiente. Escolha em qual quer entrar.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Financeiro familiar, Proprietário, Ativo' })).toBeVisible();
    // Sem autorização de criação, não oferece criar.
    await expect(page.getByRole('button', { name: 'Criar ambiente' })).toHaveCount(0);
  });

  test('zero vínculos sem autorização: aguardando convite', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto('/workspaces?cenario=nenhum');

    await expect(page.getByRole('status')).toContainText('Aguardando convite');
    await expect(page.getByRole('button', { name: 'Criar ambiente' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Tenho um convite' }).click();
    await expect(page).toHaveURL(/\/invite$/);
    await expect(page.getByRole('button', { name: 'Aceitar convite' })).toBeVisible();
    expect(erros).toEqual([]);
  });

  test('zero vínculos com autorização: convida a criar o primeiro', async ({ page }) => {
    await page.goto('/workspaces?cenario=nenhum-autorizado');

    await expect(page.getByRole('status')).toContainText('Crie seu primeiro ambiente');
    await expect(page.getByRole('button', { name: 'Tenho um convite' })).toBeVisible();
    await page.getByRole('button', { name: 'Criar ambiente' }).click();
    await expect(page).toHaveURL(/\/workspaces\/new\?cenario=nenhum-autorizado$/);
    await expect(titulo(page, 'Novo ambiente')).toBeVisible();
  });

  test('todos os vínculos bloqueados: vai para acesso inativo', async ({ page }) => {
    await page.goto('/workspaces?cenario=bloqueado');
    await expect(page).toHaveURL(/\/inactive\?/);
    await expect(page.getByRole('group', { name: 'Ambiente temporariamente bloqueado' })).toBeVisible();
  });
});

test.describe('/workspaces/new', () => {
  test('envio vazio mostra o resumo de erros e marca os campos', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto('/workspaces/new');

    // Moeda e fuso já vêm sugeridos, como no protótipo.
    await expect(page.getByRole('button', { name: 'Moeda: Real (BRL)' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Fuso horário: Brasília (America/Sao_Paulo)' })).toBeVisible();

    await page.getByRole('button', { name: 'Criar ambiente' }).click();

    const alerta = page.getByRole('alert').filter({ hasText: 'Corrija 2 campos' });
    await expect(alerta).toBeVisible();
    await expect(alerta).toContainText('Informe um nome com pelo menos 2 caracteres.');
    await expect(alerta).toContainText('Escolha o tipo do ambiente.');
    await expect(page.getByRole('textbox', { name: 'Nome' })).toHaveAttribute('aria-invalid', 'true');
    await expect(page).toHaveURL(/\/workspaces\/new$/);
    expect(erros).toEqual([]);
  });

  test('preenche e cria o ambiente', async ({ page }) => {
    await page.goto('/workspaces/new');

    await page.getByRole('textbox', { name: 'Nome' }).fill('Financeiro familiar');
    await escolher(page, 'Tipo', 'Familiar');
    await escolher(page, 'Moeda', 'Euro (EUR)');
    await escolher(page, 'Fuso horário', 'Lisboa (Europe/Lisbon)');
    await page.getByRole('button', { name: 'Criar ambiente' }).click();

    await expect(page).toHaveURL(/\/$/);
  });

  test('preenche só pelo teclado', async ({ page }) => {
    await page.goto('/workspaces/new');

    await page.getByRole('textbox', { name: 'Nome' }).focus();
    await page.keyboard.type('Casa');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Tipo: Selecionar' })).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('radio', { name: 'Pessoal', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    // Ao escolher, a lista fecha e o foco volta ao botão do campo.
    await expect(page.getByRole('button', { name: 'Tipo: Pessoal' })).toBeFocused();

    await page.getByRole('button', { name: 'Criar ambiente' }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/$/);
  });

  test('cancelar volta para a lista de ambientes', async ({ page }) => {
    await page.goto('/workspaces/new');
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page).toHaveURL(/\/workspaces\?/);
    await expect(titulo(page, 'Escolher ambiente')).toBeVisible();
  });

  test('sem autorização de criação: mostra sem acesso, sem formulário', async ({ page }) => {
    await page.goto('/workspaces/new?cenario=um');

    await expect(page.getByRole('alert')).toContainText('Sem autorização para criar ambiente');
    await expect(page.getByRole('textbox', { name: 'Nome' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Voltar para ambientes' }).click();
    await expect(page.getByText('Você tem acesso a 1 ambiente. Escolha em qual quer entrar.')).toBeVisible();
  });
});

test.describe('/inactive', () => {
  const casos = [
    { motivo: 'usuario', titulo: 'Acesso temporariamente bloqueado', texto: 'Seu usuário está inativo' },
    { motivo: 'vinculo', titulo: 'Acesso a este ambiente bloqueado', texto: 'Seu vínculo com este ambiente foi inativado' },
    { motivo: 'ambiente', titulo: 'Ambiente temporariamente bloqueado', texto: 'bloqueado para todos os membros' },
  ] as const;

  for (const caso of casos) {
    test(`motivo ${caso.motivo}: explica o bloqueio em texto e oferece sair`, async ({ page }) => {
      const erros = vigiarErros(page);
      await page.goto(`/inactive?motivo=${caso.motivo}&cenario=bloqueado`);

      await expect(titulo(page, 'Acesso inativo')).toBeVisible();
      const painel = page.getByRole('group', { name: caso.titulo });
      await expect(painel).toContainText(caso.texto);
      await expect(painel).toContainText('Entre em contato com a administração');
      await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible();
      // Sem outros vínculos ativos, não há para onde trocar.
      await expect(page.getByRole('button', { name: 'Escolher outro ambiente' })).toHaveCount(0);
      expect(erros).toEqual([]);
    });
  }

  test('usuário inativo vai para a tela cheia, mesmo com vínculos', async ({ page }) => {
    await page.goto('/workspaces?cenario=usuario-inativo');
    await expect(page).toHaveURL(/\/inactive\?/);
    await expect(page.getByRole('group', { name: 'Acesso temporariamente bloqueado' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Escolher outro ambiente' })).toHaveCount(0);
  });

  test('vínculo bloqueado com outros ambientes ativos: permite escolher outro', async ({ page }) => {
    await page.goto('/inactive?motivo=vinculo&cenario=varios');
    await page.getByRole('button', { name: 'Escolher outro ambiente' }).click();
    await expect(page.getByText('Você tem acesso a 3 ambientes. Escolha em qual quer entrar.')).toBeVisible();
  });

  test('motivo ausente ou inválido assume o bloqueio do usuário', async ({ page }) => {
    await page.goto('/inactive?motivo=xyz');
    await expect(page.getByRole('group', { name: 'Acesso temporariamente bloqueado' })).toBeVisible();
  });

  test('sair leva para o login', async ({ page }) => {
    await page.goto('/inactive?motivo=usuario');
    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  });
});
