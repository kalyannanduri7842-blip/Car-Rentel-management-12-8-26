import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const IGNORE_DIRS = new Set(['node_modules', 'dist', 'build', '.git', 'coverage', 'data', 'playwright-report', 'test-results']);
const CODE_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.json', '.md', '.yml', '.yaml']);

let totalFiles = 0;
let totalLines = 0;
let nonEmptyLines = 0;
const byArea = { backend: 0, frontend: 0, docs: 0, scripts: 0, root: 0 };

function walk(dir, area) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const next = dir === rootDir && byArea[entry.name] !== undefined ? entry.name : area;
      walk(full, next);
    } else if (CODE_EXTS.has(path.extname(entry.name)) && entry.name !== 'package-lock.json') {
      const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
      const code = lines.filter((l) => l.trim().length > 0).length;
      totalFiles++;
      totalLines += lines.length;
      nonEmptyLines += code;
      byArea[area] = (byArea[area] || 0) + code;
    }
  }
}

walk(rootDir, 'root');
console.log(JSON.stringify({ totalFiles, totalLines, nonEmptyLines, byArea }, null, 2));
