// Subsets the self-hosted display fonts down to the characters this site can render.
//
// Runs before `next dev` and `next build` (see package.json). It reads the upstream variable fonts
// in fonts/ (committed, OFL), keeps only the characters the site uses, pins the axes the way
// Google Fonts does for the same family, and writes app/fonts/*.woff2 (generated, gitignored).
// app/layout.tsx loads those files through next/font/local.
//
// scripts/check-font-coverage.mjs runs after the build. It fails the build if a page renders a
// character that the source font has but the subset is missing, so editing the text can never
// quietly fall back to Georgia or Times.
//
// Node only (subset-font = HarfBuzz compiled to wasm), so it runs the same locally and in CI.

import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import subsetFont from 'subset-font';
import { namesContaining, renameFont } from './font-names.mjs';

// fontverter (sfnt to woff2) is subset-font's own dependency: resolve it from there.
const fontverter = createRequire(createRequire(import.meta.url).resolve('subset-font'))('fontverter');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OUT_DIR = path.join(ROOT, 'app', 'fonts');

// One entry per generated file.
// axes: pinned the way the Google Fonts CSS API pins axes a request does not name: opsz 14 for both
//   Fraunces and Source Serif 4 (found by fitting outlines to the files next/font/google served);
//   Fraunces SOFT and WONK stay at the font's defaults. Shaping the site's text with HarfBuzz gave the
//   same glyphs and advances as the served files, with outlines within rounding (one font unit).
//   The wght axis is kept whole, so every weight the CSS asks for renders as it did before.
// licence: the OFL text that ships with the font (served at /fonts/).
// features: exactly the OpenType features the Google-served file had, so nothing new switches on.
//   (No onum/lnum in the Source Serif files Google served, so figures look as they did.)
// rename: the Source fonts are OFL with Reserved Font Name "Source". A subset is a Modified Version,
//   which may not use that name, so the subset is renamed. Copyright and licence records stay.
const SOURCE_NOTE =
  'Modified Version (subset) of the Adobe font named in the copyright notice, renamed as its Reserved Font Name requires. SIL Open Font License 1.1.';
export const FACES = [
  {
    file: 'fraunces-normal.woff2',
    source: 'fonts/fraunces/Fraunces-Roman-VF.ttf',
    licence: 'public/fonts/OFL-Fraunces.txt',
    axes: { opsz: 14, SOFT: 0, WONK: 1 },
    features: ['liga', 'rvrn', 'kern'],
  },
  {
    file: 'fraunces-italic.woff2',
    source: 'fonts/fraunces/Fraunces-Italic-VF.ttf',
    licence: 'public/fonts/OFL-Fraunces.txt',
    axes: { opsz: 14, SOFT: 0, WONK: 1 },
    features: ['liga', 'rvrn', 'kern'],
  },
  {
    file: 'article-serif-normal.woff2',
    source: 'fonts/source-serif-4/SourceSerif4-Roman-VF.ttf',
    licence: 'public/fonts/OFL-SourceSerif4.txt',
    axes: { opsz: 14 },
    features: ['ccmp', 'dnom', 'frac', 'liga', 'locl', 'numr', 'pnum', 'tnum', 'kern', 'mark', 'mkmk'],
    rename: { family: 'Article Serif', replace: [[/Source Serif 4/g, 'Article Serif'], [/SourceSerif4/g, 'ArticleSerif']] },
  },
  {
    file: 'article-serif-italic.woff2',
    source: 'fonts/source-serif-4/SourceSerif4-Italic-VF.ttf',
    licence: 'public/fonts/OFL-SourceSerif4.txt',
    axes: { opsz: 14 },
    features: ['ccmp', 'dnom', 'frac', 'liga', 'locl', 'numr', 'pnum', 'tnum', 'kern', 'mark', 'mkmk'],
    rename: { family: 'Article Serif', replace: [[/Source Serif 4/g, 'Article Serif'], [/SourceSerif4/g, 'ArticleSerif']] },
  },
  {
    file: 'article-sans-normal.woff2',
    source: 'fonts/source-sans-3/SourceSans3-Roman-VF.ttf',
    licence: 'public/fonts/OFL-SourceSans3.txt',
    axes: {},
    features: ['ccmp', 'dnom', 'frac', 'liga', 'locl', 'numr', 'pnum', 'kern', 'mark', 'mkmk'],
    rename: { family: 'Article Sans', replace: [[/Source Sans 3/g, 'Article Sans'], [/SourceSans3/g, 'ArticleSans']] },
  },
];
export const RENAME_NOTE = SOURCE_NOTE;

// Fonts for these scripts are picked by the CSS stack (Frank Ruhl Libre for Hebrew), never the subsets.
const EXCLUDED = /[֐-׿יִ-ﭏ]/u;

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, exts, out);
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(p);
  }
  return out;
}

// HTML/JSX entities (&mdash;, &#8217;, &#x2019;) decoded to the characters they render.
function decodeEntities(text) {
  const found = text.match(/&(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);/gi) ?? [];
  return found.map((e) => cheerio.load(`<p>${e}</p>`)('p').text()).join('');
}

// CSS `content:` strings, with escapes like \2014 decoded.
function cssContentChars(css) {
  let s = '';
  for (const m of css.matchAll(/content\s*:\s*([^;}]+)/g)) {
    for (const q of m[1].matchAll(/(['"])((?:\\.|(?!\1).)*)\1/g)) {
      s += q[2].replace(/\\([0-9a-f]{1,6})\s?/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
    }
  }
  return s;
}

/** Every character the site can render: article, UI strings, legal copy, 404 page, CSS content. */
export function collectSiteText() {
  let text = '';
  // Printable ASCII is always kept: cheap, and covers URLs, numbers and code-like strings.
  for (let c = 0x20; c < 0x7f; c++) text += String.fromCharCode(c);
  text += ' ';

  // The article as the original page renders it (entities decoded, visible attributes included).
  const legacy = cheerio.load(fs.readFileSync(path.join(ROOT, 'legacy', 'index.html'), 'utf8'));
  legacy('script, style, noscript').remove();
  text += legacy('body').text();
  legacy('[alt], [title], [placeholder]').each((_, el) => {
    for (const a of ['alt', 'title', 'placeholder']) text += legacy(el).attr(a) ?? '';
  });

  // Content, components and app source: every literal, including text only rendered after hydration.
  const sources = [
    ...walk(path.join(ROOT, 'content'), ['.ts', '.tsx', '.json']),
    ...walk(path.join(ROOT, 'components'), ['.ts', '.tsx', '.js']),
    ...walk(path.join(ROOT, 'app'), ['.ts', '.tsx']),
  ];
  for (const file of sources) {
    const src = fs.readFileSync(file, 'utf8');
    text += src + decodeEntities(src);
  }
  for (const file of walk(path.join(ROOT, 'app'), ['.css'])) text += cssContentChars(fs.readFileSync(file, 'utf8'));

  // CSS text-transform can render the other case of any letter, so both cases are kept.
  text += text.toUpperCase() + text.toLowerCase();

  const chars = new Set();
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp < 0x20 || (cp >= 0x7f && cp < 0xa0) || EXCLUDED.test(ch)) continue;
    chars.add(ch);
  }
  return [...chars].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join('');
}

async function main() {
  const text = collectSiteText();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const face of FACES) {
    let sfnt = await subsetFont(fs.readFileSync(path.join(ROOT, face.source)), text, {
      targetFormat: 'sfnt',
      variationAxes: Object.keys(face.axes).length ? face.axes : undefined,
      keepFeatures: face.features,
      // The Google-served files carried no hinting either.
      noHinting: true,
      // Keep the copyright, licence description and licence URL (OFL 1.1 section 2).
      preserveNameIds: [0, 13, 14],
    });
    if (face.rename) {
      sfnt = renameFont(Buffer.from(sfnt), { replace: face.rename.replace, description: RENAME_NOTE });
      const left = namesContaining(sfnt, 'Source');
      if (left.length) {
        throw new Error(`${face.file}: name records still say "Source": ${left.map((r) => `${r.nameID}=${r.text}`).join('; ')}`);
      }
    }
    const buf = Buffer.from(await fontverter.convert(Buffer.from(sfnt), 'woff2'));
    fs.writeFileSync(path.join(OUT_DIR, face.file), buf);
    console.log(`font-subset: app/fonts/${face.file} ${(buf.length / 1024).toFixed(1)} KB`);
  }
  console.log(`font-subset: ${[...text].length} characters`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
