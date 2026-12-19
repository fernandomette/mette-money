import { describe, expect, it } from 'vitest';

import { lerEstado } from './ler-estado';
import { conviteSchema, loginSchema, recuperarSchema, verificarSchema } from './schemas';

describe('loginSchema', () => {
  it('aceita e normaliza o e-mail para minúsculas e sem espaços', () => {
    const resultado = loginSchema.parse({ email: '  Pessoa@Exemplo.COM ', senha: 'x' });
    expect(resultado.email).toBe('pessoa@exemplo.com');
  });

  it('exige e-mail e senha', () => {
    const resultado = loginSchema.safeParse({ email: '', senha: '' });
    expect(resultado.success).toBe(false);
    const mensagens = resultado.error?.issues.map((issue) => issue.message);
    expect(mensagens).toEqual(['Informe o e-mail.', 'Informe a senha.']);
  });

  it('recusa e-mail sem formato válido', () => {
    const resultado = recuperarSchema.safeParse({ email: 'pessoa@' });
    expect(resultado.error?.issues[0]?.message).toBe('Informe um e-mail válido, como nome@exemplo.com.');
  });
});

describe('conviteSchema', () => {
  it('exige senha com pelo menos 8 caracteres', () => {
    const resultado = conviteSchema.safeParse({ senha: 'curta', confirmacao: 'curta' });
    expect(resultado.error?.issues[0]?.message).toBe('A senha precisa ter pelo menos 8 caracteres.');
  });

  it('aponta a confirmação diferente no campo de confirmação', () => {
    const resultado = conviteSchema.safeParse({ senha: 'senha-longa', confirmacao: 'outra-senha' });
    expect(resultado.error?.issues[0]).toMatchObject({ path: ['confirmacao'], message: 'As senhas não são iguais.' });
  });

  it('aceita senhas iguais', () => {
    expect(conviteSchema.safeParse({ senha: 'senha-longa', confirmacao: 'senha-longa' }).success).toBe(true);
  });
});

describe('verificarSchema', () => {
  it('aceita código com espaço colado do e-mail', () => {
    expect(verificarSchema.parse({ codigo: '123 456', dispositivo: 'Meu celular' }).codigo).toBe('123456');
  });

  it.each(['12345', '1234567', 'abcdef'])('recusa o código %s', (codigo) => {
    const resultado = verificarSchema.safeParse({ codigo, dispositivo: 'Meu celular' });
    expect(resultado.error?.issues[0]?.message).toBe('O código tem 6 números.');
  });

  it('exige nome do dispositivo de até 40 caracteres', () => {
    expect(verificarSchema.safeParse({ codigo: '123456', dispositivo: '  ' }).success).toBe(false);
    expect(verificarSchema.safeParse({ codigo: '123456', dispositivo: 'x'.repeat(41) }).success).toBe(false);
  });
});

describe('lerEstado', () => {
  const permitidos = ['expirado', 'invalido'] as const;

  it('devolve o estado permitido', () => {
    expect(lerEstado('expirado', permitidos)).toBe('expirado');
    expect(lerEstado(['invalido', 'expirado'], permitidos)).toBe('invalido');
  });

  it('ignora valor ausente ou desconhecido', () => {
    expect(lerEstado(undefined, permitidos)).toBeUndefined();
    expect(lerEstado('qualquer', permitidos)).toBeUndefined();
  });
});
