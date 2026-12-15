// Navegação principal (card #16): abas Início, Mensal, Lançar, Cartões e Contas, cabeçalho com
// ambiente e período, menu inferior no celular e lateral no tablet/desktop.
// Roda nos dois projetos (desktop e celular) e, no fim, em 320, 768 e 1024px de largura.
// Só dados fictícios (ambiente `ficticio-familiar`).
import { expect, test, type Page } from '@playwright/test';

const AMBIENTE = '/w/ficticio-familiar';

const abas = [
  { nome: 'Início', rota: 'home' },
  { nome: 'Mensal', rota: 'monthly' },
  { nome: 'Lançar', rota: 'new' },
  { nome: 'Cartões', rota: 'cards' },
  { nome: 'Contas', rota: 'accounts' },
] as const;

function menu(page: Page) {
  return page.getByRole('navigation', { name: 'Navegação principal' });
}

function tituloDaTela(page: Page) {
  return page.getByRole('heading', { level: 1 });
}

/** Junta erros do console e exceções da página, para o teste falhar se houver algum. */
function coletarErros(page: Page) {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

test('abre o Início com cabeçalho de ambiente e período, sem erros no console', async ({ page }) => {
  const erros = coletarErros(page);
  await page.goto(`${AMBIENTE}/home`);

  await expect(tituloDaTela(page)).toHaveText('Início');
  const cabecalho = page.getByRole('banner');
  await expect(cabecalho).toContainText('Financeiro familiar');
  await expect(cabecalho).toContainText('Período: Dezembro 2026');
  await expect(cabecalho).toContainText('Dados fictícios');
  await expect(page.getByRole('group', { name: 'Saldo disponível' })).toContainText('R$ 8.450,00');
  await expect(page).toHaveTitle('Início · Mette Money');
  expect(erros).toEqual([]);
});

test('/w/:id sozinho abre a aba Início', async ({ page }) => {
  await page.goto(AMBIENTE);

  await expect(page).toHaveURL(new RegExp(`${AMBIENTE}/home$`));
  await expect(tituloDaTela(page)).toHaveText('Início');
});

test('navega por todas as abas clicando no menu; a ativa tem aria-current', async ({ page }) => {
  const erros = coletarErros(page);
  await page.goto(`${AMBIENTE}/home`);

  for (const aba of abas) {
    const link = menu(page).getByRole('link', { name: aba.nome, exact: true });
    await link.click();

    await expect(page).toHaveURL(new RegExp(`${AMBIENTE}/${aba.rota}$`));
    await expect(tituloDaTela(page)).toHaveText(aba.nome);
    await expect(link).toHaveAttribute('aria-current', 'page');
    // Só uma aba ativa por vez.
    await expect(menu(page).locator('[aria-current="page"]')).toHaveCount(1);
  }
  expect(erros).toEqual([]);
});

// Roda também no celular: há quem use teclado físico/Bluetooth no telefone.
test('navega pelo teclado: Tab até Cartões, Enter abre e o foco vai para o título', async ({ page }) => {
  await page.goto(`${AMBIENTE}/home`);
  await expect(tituloDaTela(page)).toHaveText('Início');

  const textoFocado = () => page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    if ((await textoFocado()) === 'Cartões') break;
  }
  expect(await textoFocado()).toBe('Cartões');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(new RegExp(`${AMBIENTE}/cards$`));
  await expect(tituloDaTela(page)).toHaveText('Cartões');
  await expect(tituloDaTela(page)).toBeFocused();
});

test('"Pular para o conteúdo" é o primeiro Tab e leva ao título da tela', async ({ page }) => {
  await page.goto(`${AMBIENTE}/monthly`);
  await expect(tituloDaTela(page)).toHaveText('Mensal');

  await page.keyboard.press('Tab');
  const pular = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(pular).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(tituloDaTela(page)).toBeFocused();
});

test('botões do Início e do Mensal levam às abas Contas e Lançar', async ({ page }) => {
  await page.goto(`${AMBIENTE}/home`);
  await page.getByRole('button', { name: 'Conferir saldos' }).click();
  await expect(page).toHaveURL(new RegExp(`${AMBIENTE}/accounts$`));
  await expect(tituloDaTela(page)).toBeFocused();

  await page.goto(`${AMBIENTE}/monthly`);
  await page.getByRole('button', { name: 'Adicionar despesa ou receita' }).click();
  await expect(page).toHaveURL(new RegExp(`${AMBIENTE}/new$`));
});

test('Mensal mostra status com texto, não só cor', async ({ page }) => {
  await page.goto(`${AMBIENTE}/monthly`);

  await expect(page.getByText('Pendente', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Vencido', { exact: true })).toBeVisible();
  await expect(page.getByText('Recebido', { exact: true })).toBeVisible();
});

test('Cartões: o grupo de faturamento abre e fecha a lista de cartões', async ({ page }) => {
  await page.goto(`${AMBIENTE}/cards`);
  const grupoY = page.getByRole('button', { name: /cartão de Banco Y · Titular A$/ });

  await expect(grupoY).toHaveAttribute('aria-expanded', 'false');
  await grupoY.click();
  await expect(grupoY).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('group', { name: 'Banco Y · Titular A' })).toContainText('R$ 530,00');
});

test('Contas: investimentos ficam ocultos até o usuário pedir', async ({ page }) => {
  await page.goto(`${AMBIENTE}/accounts`);
  const investimentos = page.getByRole('group', { name: 'Investimentos' });

  await expect(investimentos).toContainText('••••••');
  await expect(investimentos).not.toContainText('R$');
  await page.getByRole('button', { name: 'Mostrar investimentos' }).click();
  await expect(investimentos).toContainText('R$ 12.000,00');
  await page.getByRole('button', { name: 'Ocultar investimentos' }).click();
  await expect(investimentos).not.toContainText('R$');
});

test('Lançar valida os campos e avisa que nada foi gravado', async ({ page }) => {
  await page.goto(`${AMBIENTE}/new`);

  await page.getByRole('button', { name: 'Salvar lançamento' }).click();
  await expect(page.getByRole('alert')).toContainText('Escolha o tipo do lançamento.');

  await page.getByRole('button', { name: /^Tipo: / }).click();
  await page.getByRole('radio', { name: 'Despesa', exact: true }).click();
  await page.getByLabel('Valor (R$)').fill('50,00');
  await page.getByRole('button', { name: /^Categoria: / }).click();
  await page.getByRole('radio', { name: 'Comida e Limpeza', exact: true }).click();
  await page.getByRole('button', { name: /^Conta: / }).click();
  await page.getByRole('radio', { name: 'Banco A', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar lançamento' }).click();

  const aviso = page.getByRole('status').filter({ hasText: 'Lançamento fictício conferido' });
  await expect(aviso).toContainText('Despesa de R$ 50,00 em Comida e Limpeza');
  await expect(aviso).toContainText('Nada foi gravado');
});

test('ambiente inexistente mostra "sem acesso" e nenhum dado financeiro', async ({ page }) => {
  await page.goto('/w/ambiente-que-nao-existe/home');

  await expect(page.getByRole('alert')).toContainText('Ambiente não encontrado');
  await expect(menu(page)).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('R$');
});

// Larguras da spec (seção 10): celular 320–767 (menu inferior), tablet 768–1023 e
// desktop >= 1024 (menu lateral). Em todas: sem rolagem lateral e com as cinco abas.
const larguras = [
  { largura: 320, menuEsperado: 'inferior' },
  { largura: 768, menuEsperado: 'lateral' },
  { largura: 1024, menuEsperado: 'lateral' },
] as const;

for (const { largura, menuEsperado } of larguras) {
  test.describe(`${largura}px`, () => {
    test.use({ viewport: { width: largura, height: 800 } });

    test(`menu ${menuEsperado}, cinco abas e sem rolagem lateral`, async ({ page }) => {
      for (const aba of abas) {
        await page.goto(`${AMBIENTE}/${aba.rota}`);
        await expect(tituloDaTela(page)).toHaveText(aba.nome);

        const caixa = await menu(page).boundingBox();
        expect(caixa).not.toBeNull();
        if (!caixa) return;
        if (menuEsperado === 'inferior') {
          // Encostado no rodapé e na largura toda da tela.
          expect(Math.round(caixa.y + caixa.height)).toBe(800);
          expect(Math.round(caixa.width)).toBe(largura);
        } else {
          // Encostado à esquerda, na altura toda, e estreito.
          expect(Math.round(caixa.x)).toBe(0);
          expect(Math.round(caixa.height)).toBe(800);
          expect(caixa.width).toBeLessThanOrEqual(240);
        }
        await expect(menu(page).getByRole('link')).toHaveCount(abas.length);

        const larguraDoConteudo = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(larguraDoConteudo).toBeLessThanOrEqual(largura);
      }
    });
  });
}
