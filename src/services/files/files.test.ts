// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { sanitizeFileName } from './file-name';
import { createPlatformFileAdapter } from './files';
import { createUnsupportedFileAdapter } from './unsupported-file-adapter';
import { createWebFileAdapter } from './web-file-adapter';

describe('sanitizeFileName', () => {
  it('remove pastas, caracteres proibidos e ponto inicial', () => {
    expect(sanitizeFileName('../../etc/passwd')).toBe('-..-etc-passwd');
    expect(sanitizeFileName('backup:2026?.xlsx')).toBe('backup-2026-.xlsx');
    expect(sanitizeFileName('.oculto')).toBe('oculto');
    expect(sanitizeFileName('   ')).toBe('arquivo');
    expect(sanitizeFileName('a'.repeat(300))).toHaveLength(120);
  });
});

describe('adaptador de arquivos na web', () => {
  let clicked: HTMLAnchorElement[] = [];

  beforeEach(() => {
    clicked = [];
    // O jsdom não implementa URLs de Blob nem o download de verdade: simulamos os dois.
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:ficticio'), revokeObjectURL: vi.fn() }));
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push(this);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('a versão usada nos testes (web) é a do navegador', () => {
    expect(createPlatformFileAdapter().supported).toBe(true);
  });

  it('baixa com nome saneado e não deixa o link na página', async () => {
    await createWebFileAdapter().download({ fileName: 'pasta/backup.csv', mimeType: 'text/csv', content: 'a;b' });
    expect(clicked).toHaveLength(1);
    expect(clicked[0]?.download).toBe('pasta-backup.csv');
    expect(clicked[0]?.href).toBe('blob:ficticio');
    expect(document.querySelector('a')).toBeNull();
  });

  function choose(file: File | null) {
    const input = document.querySelector<HTMLInputElement>('[data-testid="file-adapter-input"]');
    if (!input) throw new Error('input não criado');
    if (file === null) {
      input.dispatchEvent(new Event('cancel'));
      return input;
    }
    Object.defineProperty(input, 'files', { value: [file] });
    input.dispatchEvent(new Event('change'));
    return input;
  }

  it('entrega o arquivo escolhido e respeita os tipos aceitos', async () => {
    vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);
    const promise = createWebFileAdapter().pickFile({ accept: ['.csv', 'text/csv'] });
    const input = choose(new File(['x;y'], 'dados-ficticios.csv', { type: 'text/csv' }));
    expect(input.accept).toBe('.csv,text/csv');
    const picked = await promise;
    expect(picked).toMatchObject({ name: 'dados-ficticios.csv', mimeType: 'text/csv', size: 3 });
    expect(new TextDecoder().decode(await picked?.readBytes())).toBe('x;y');
    expect(document.querySelector('input')).toBeNull();
  });

  it('cancelar devolve null', async () => {
    vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);
    const promise = createWebFileAdapter().pickFile();
    choose(null);
    await expect(promise).resolves.toBeNull();
  });

  it('recusa arquivo maior que o limite', async () => {
    vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);
    const promise = createWebFileAdapter().pickFile({ maxBytes: 2 });
    choose(new File(['123'], 'grande.csv'));
    await expect(promise).rejects.toMatchObject({ kind: 'validation' });
  });
});

describe('adaptador de arquivos no nativo (ainda não suportado)', () => {
  it('avisa que não há suporte', async () => {
    const adapter = createUnsupportedFileAdapter();
    expect(adapter.supported).toBe(false);
    await expect(adapter.pickFile()).rejects.toMatchObject({ kind: 'unexpected' });
    await expect(adapter.download({ fileName: 'a', mimeType: 'text/plain', content: '' })).rejects.toMatchObject({
      kind: 'unexpected',
    });
  });
});

describe('adaptador web sem document (pré-renderização no servidor)', () => {
  it('pode ser criado antes de existir document', () => {
    const missing = () => {
      throw new ReferenceError('document is not defined');
    };
    expect(() => createWebFileAdapter(missing)).not.toThrow();
  });
});
