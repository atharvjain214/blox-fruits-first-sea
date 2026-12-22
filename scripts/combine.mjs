// Joins src/parts/<name>-N.js into src/<name>.js before dev, build and tests.
// This keeps the large engine and renderer files readable in the repository.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const partsDir = join(root, 'src', 'parts');

for (const name of ['engine', 'render', 'render3d']) {
  const files = readdirSync(partsDir)
    .filter((f) => f.startsWith(`${name}-`) && f.endsWith('.js'))
    .sort((a, b) => parseInt(a.split('-')[1], 10) - parseInt(b.split('-')[1], 10));
  if (!files.length) {
    console.error(`No part files found for ${name} in ${partsDir}`);
    process.exit(1);
  }
  const code = files.map((f) => readFileSync(join(partsDir, f), 'utf8')).join('').replace(/\n*$/, '\n');
  mkdirSync(join(root, 'src'), { recursive: true });
  writeFileSync(join(root, 'src', `${name}.js`), code);
  console.log(`Built src/${name}.js from ${files.length} parts`);
}
