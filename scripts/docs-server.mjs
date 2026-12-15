// Visualizador local dos documentos .mdx da pasta docs/.
//
// Uso: npm run docs  ->  abre http://localhost:8095
//
// Renderiza cada .mdx com as maquetes (Screen, Panel, Stage...) e os
// diagramas mermaid, para analisar o layout proposto pelo navegador.
// O arquivo é lido de novo a cada requisição: salve o .mdx e recarregue
// a página para ver a alteração. Só escuta em 127.0.0.1 (não fica
// acessível na rede) e é uma ferramenta de desenvolvimento, fora do app.

import { createServer } from 'node:http';
import { readdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { evaluate } from '@mdx-js/mdx';
import { createElement } from 'react';
import * as runtime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';

const require = createRequire(import.meta.url);
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(rootDir, 'docs');
const mermaidFile = require.resolve('mermaid/dist/mermaid.min.js');
const port = Number(process.env.DOCS_PORT ?? 8095);
const host = '127.0.0.1';

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Lista os .mdx existentes. Só nomes desta lista são aceitos na URL,
// o que impede abrir arquivos fora de docs/ (ex.: /doc/../.env).
async function listDocs() {
  const files = await readdir(docsDir);
  return files.filter((f) => f.endsWith('.mdx')).map((f) => f.slice(0, -4)).sort();
}

function frontmatterTitle(source, fallback) {
  const match = /^---[\s\S]*?^title:\s*(.+)$[\s\S]*?^---/m.exec(source);
  return match ? match[1].trim().replace(/^['"]|['"]$/g, '') : fallback;
}

function page(title, body, docs, current) {
  const nav = docs
    .map((name) =>
      name === current
        ? `<strong>${escapeHtml(name)}</strong>`
        : `<a href="/doc/${encodeURIComponent(name)}">${escapeHtml(name)}</a>`,
    )
    .join(' · ');
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
  body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #142D27; background: #F5F8F6; line-height: 1.55; }
  header { position: sticky; top: 0; background: #142D27; color: #fff; padding: 10px 20px; font-size: 14px; z-index: 1; }
  header a { color: #34D399; }
  main { max-width: 960px; margin: 0 auto; padding: 24px 20px 64px; }
  a { color: #14634D; }
  table { border-collapse: collapse; width: 100%; margin: 16px 0; background: #fff; font-size: 14px; }
  th, td { border: 1px solid #C9D6D0; padding: 6px 10px; text-align: left; vertical-align: top; }
  th { background: #E3ECE8; }
  pre { background: #fff; border: 1px solid #C9D6D0; border-radius: 8px; padding: 12px; overflow-x: auto; }
  code { font-size: 0.92em; }
  blockquote { margin: 16px 0; padding: 4px 16px; border-left: 4px solid #14634D; background: #EDF2EF; }
  .mermaid { background: #fff; text-align: center; }
  .erro { background: #fff; border: 2px solid #B42318; border-radius: 8px; padding: 16px; white-space: pre-wrap; }
</style>
</head>
<body>
<header>Docs locais (somente leitura): ${nav}</header>
<main>${body}</main>
<script src="/mermaid.js"></script>
<script>
  // Troca os blocos \`\`\`mermaid por diagramas desenhados.
  document.querySelectorAll('code.language-mermaid').forEach((code) => {
    const div = document.createElement('div');
    div.className = 'mermaid';
    div.textContent = code.textContent;
    code.parentElement.replaceWith(div);
  });
  mermaid.initialize({ startOnLoad: false, securityLevel: 'strict' });
  mermaid.run();
</script>
</body>
</html>`;
}

async function renderDoc(name) {
  const source = await readFile(path.join(docsDir, `${name}.mdx`), 'utf8');
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkFrontmatter, remarkGfm],
  });
  return { title: frontmatterTitle(source, name), html: renderToStaticMarkup(createElement(Content)) };
}

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store' });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${host}`);
  const docs = await listDocs();

  if (url.pathname === '/mermaid.js') {
    return send(res, 200, 'text/javascript', await readFile(mermaidFile));
  }

  if (url.pathname === '/') {
    const list = docs
      .map((name) => `<li><a href="/doc/${encodeURIComponent(name)}">${escapeHtml(name)}.mdx</a></li>`)
      .join('');
    return send(res, 200, 'text/html', page('Docs locais', `<h1>Documentos</h1><ul>${list}</ul>`, docs));
  }

  let name = null;
  if (url.pathname.startsWith('/doc/')) {
    try {
      name = decodeURIComponent(url.pathname.slice(5));
    } catch {
      return send(res, 400, 'text/html', page('Requisição inválida', '<h1>Caminho inválido</h1>', docs));
    }
  }
  if (!name || !docs.includes(name)) {
    return send(res, 404, 'text/html', page('Não encontrado', '<h1>Documento não encontrado</h1>', docs));
  }

  try {
    const { title, html } = await renderDoc(name);
    return send(res, 200, 'text/html', page(title, html, docs, name));
  } catch (error) {
    // Erro de sintaxe no .mdx: mostra a mensagem na página em vez de derrubar o servidor.
    const body = `<h1>Erro ao renderizar ${escapeHtml(name)}.mdx</h1><div class="erro">${escapeHtml(error.message)}</div>`;
    return send(res, 500, 'text/html', page('Erro', body, docs, name));
  }
});

server.listen(port, host, async () => {
  console.log(`Docs em http://localhost:${port}`);
  for (const name of await listDocs()) console.log(`  http://localhost:${port}/doc/${name}`);
});
