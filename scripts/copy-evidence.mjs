// Copies the evidence images the article actually uses from evidence/ into public/evidence/, so Next.js serves them.
// evidence/ stays the source of truth and is never changed. public/evidence/ is gitignored and rebuilt on every dev/build run.
// Files in evidence/ that no <img> in legacy/index.html points at are NOT copied, so they are not published.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(root, 'evidence');
const to = join(root, 'public', 'evidence');
const legacy = join(root, 'legacy', 'index.html');

if (!existsSync(from) || !existsSync(legacy)) {
  console.error(`copy-evidence: missing ${existsSync(from) ? 'legacy/index.html' : 'evidence/ folder'}`);
  process.exit(1);
}

const $ = cheerio.load(readFileSync(legacy, 'utf8'));
const used = new Set(
  $('img')
    .toArray()
    .map((el) => $(el).attr('src') ?? '')
    .filter((src) => src.startsWith('evidence/'))
    .map((src) => src.slice('evidence/'.length))
);

rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
let copied = 0;
for (const file of used) {
  if (!existsSync(join(from, file))) {
    console.error(`copy-evidence: article uses evidence/${file} but it is missing`);
    process.exit(1);
  }
  cpSync(join(from, file), join(to, file));
  copied++;
}
console.log(`copy-evidence: copied ${copied} referenced image(s) to public/evidence/`);
