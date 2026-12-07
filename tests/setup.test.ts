import { describe, expect, it } from 'vitest';

// Teste de fumaça da etapa 00: garante que o runner está configurado.
// Testes de regras financeiras começam na etapa 01/03.
describe('ambiente de testes', () => {
  it('executa o vitest', () => {
    expect(1 + 1).toBe(2);
  });
});
