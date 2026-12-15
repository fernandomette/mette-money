/**
 * Deixa um nome de arquivo seguro para salvar: sem pastas (`/`, `\`), sem caracteres de controle
 * nem os proibidos no Windows, sem ponto no começo (arquivo oculto) e com no máximo 120 caracteres.
 */
export function sanitizeFileName(name: string, fallback = 'arquivo'): string {
  const cleaned = Array.from(name)
    .map((char) => (char.charCodeAt(0) < 32 || '<>:"/\\|?*'.includes(char) ? '-' : char))
    .join('')
    .replace(/^[.\s]+/, '')
    .trim()
    .slice(0, 120);
  return cleaned || fallback;
}
