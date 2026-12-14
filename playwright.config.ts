// Configuração dos testes ponta a ponta (E2E) com Playwright.
// Os testes abrem o app num navegador de verdade (Chromium) e interagem como um usuário.
// Docs: https://playwright.dev/docs/test-configuration
import { defineConfig, devices } from '@playwright/test';

const PORT = 8091;
const isCI = !!process.env.CI;

export default defineConfig({
  // Pasta separada dos testes unitários (Vitest lê tests/ e src/).
  testDir: './e2e',
  // No CI, `test.only` esquecido no código faz o job falhar.
  forbidOnly: isCI,
  // No CI, tenta de novo uma vez antes de dar falha (evita falso vermelho por lentidão).
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Guarda rastro (tela, rede, console) só quando um teste falha na nova tentativa.
    trace: 'on-first-retry',
  },
  // Larguras da spec (seção 10): mobile 320–767, desktop >= 1024.
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
  // Gera o build web de produção e o serve localmente antes dos testes.
  webServer: {
    command: `npx expo export --platform web && npx expo serve --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 180_000,
  },
});
