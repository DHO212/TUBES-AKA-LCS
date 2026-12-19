import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const sourceDir = path.join(root, 'facebook');
const targetDir = path.join(root, 'frontend', 'public', 'data');

if (!existsSync(sourceDir)) {
  throw new Error(`Folder dataset tidak ditemukan: ${sourceDir}`);
}

const datasets = readdirSync(sourceDir, { withFileTypes: true })
  .filter((entry) => entry.isFile() && /^\d+\.circles$/.test(entry.name))
  .map((entry) => ({
    id: entry.name.slice(0, -8),
    filename: entry.name,
  }))
  .sort((a, b) => Number(a.id) - Number(b.id));

rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });

for (const dataset of datasets) {
  copyFileSync(
    path.join(sourceDir, dataset.filename),
    path.join(targetDir, dataset.filename),
  );
}

writeFileSync(
  path.join(targetDir, 'manifest.json'),
  JSON.stringify({ success: true, count: datasets.length, datasets }, null, 2) + '\n',
  'utf8',
);

console.log(`Disalin ${datasets.length} file .circles ke frontend/public/data/`);
