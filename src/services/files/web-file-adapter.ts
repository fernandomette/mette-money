/**
 * Arquivos no NAVEGADOR (card #18).
 * - download: cria um `Blob`, um link temporário com o atributo `download` e clica nele;
 * - upload: cria um `<input type="file">` escondido e espera a escolha (ou o cancelamento).
 *
 * O `document` só é lido na hora do uso: o build web pré-renderiza as telas no servidor (SSR),
 * onde não existe `document`, e o adaptador é criado já na raiz do app.
 */
import { AppError } from '@/domain/errors';

import { sanitizeFileName } from './file-name';
import type { FileAdapter, PickedFile } from './types';

export function createWebFileAdapter(getDocument: () => Document = () => document): FileAdapter {
  return {
    supported: true,

    async download({ fileName, mimeType, content }) {
      const doc = getDocument();
      const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = doc.createElement('a');
      link.href = url;
      link.download = sanitizeFileName(fileName);
      link.rel = 'noopener';
      link.style.display = 'none';
      doc.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
        // Libera a memória depois que o navegador iniciou o download.
        setTimeout(() => URL.revokeObjectURL(url), 0);
      }
    },

    pickFile({ accept, maxBytes } = {}) {
      return new Promise<PickedFile | null>((resolve, reject) => {
        const doc = getDocument();
        const input = doc.createElement('input');
        input.type = 'file';
        if (accept?.length) input.accept = accept.join(',');
        input.style.display = 'none';
        input.setAttribute('data-testid', 'file-adapter-input');

        const finish = () => input.remove();

        input.addEventListener('cancel', () => {
          finish();
          resolve(null);
        });
        input.addEventListener('change', () => {
          const file = input.files?.[0];
          finish();
          if (!file) return resolve(null);
          if (maxBytes !== undefined && file.size > maxBytes) {
            return reject(new AppError('validation', 'O arquivo é maior que o permitido.'));
          }
          resolve({
            name: file.name,
            mimeType: file.type,
            size: file.size,
            readBytes: () => file.arrayBuffer(),
          });
        });

        doc.body.appendChild(input);
        input.click();
      });
    },
  };
}
