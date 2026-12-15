// Regra do projeto: todo teste roda e passa. Nada de teste pulado ou isolado.
// Procura `.skip`, `.only`, `.todo`, `.fixme`, `.skipIf`, `.runIf`, `xit(`, `xdescribe(` e `xtest(` nos arquivos
// de teste (Vitest e Playwright) e falha se encontrar. Roda no `npm run check` e no CI.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const roots = ['src', 'tests', 'e2e'];
const testFile = /\.(test|spec)\.(ts|tsx|js|mjs)$/;
// Pega também as formas encadeadas e condicionais: `it.concurrent.skip(`, `test.describe.only(`,
// `it.skipIf(cond)(`, `describe.runIf(cond)(` e o `test.skip()` do Playwright dentro do teste.
const forbidden =
  /\b(?:it|test|describe|suite|bench)(?:\.\w+)*\.(?:skip|only|todo|fixme|skipIf|runIf)\b|\b(?:xit|xdescribe|xtest)\s*\(/;

async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return; // pasta não existe (ex.: tests/)
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (testFile.test(entry.name)) yield full;
  }
}

const problems = [];
for (const root of roots) {
  for await (const file of walk(root)) {
    const lines = (await readFile(file, 'utf8')).split('\n');
    lines.forEach((line, index) => {
      if (forbidden.test(line)) problems.push(`${file}:${index + 1}: ${line.trim()}`);
    });
  }
}

if (problems.length > 0) {
  console.error('[check-no-skip] Teste pulado ou isolado encontrado (todos devem rodar e passar):');
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log('[check-no-skip] OK — nenhum teste pulado ou isolado.');
