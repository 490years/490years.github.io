// Fails the build if a page could render a character that a subset font is missing.
//
// Runs after `next build` (see package.json). For each face in scripts/font-subset.mjs it checks
// two sets against the generated app/fonts/*.woff2:
//   1. every character in the rendered pages (out/**/*.html text, visible attributes, CSS content)
//   2. every character the subset step collects from the sources (catches text that only appears
//      after hydration, and a build that ran without the subset step)
// A character counts only if the upstream source font has it. Characters the source font lacks
// (Hebrew, for example) fell back to another font before subsetting too, so they are not errors.
// It also fails if a face's OFL licence text is not in out/, or if a renamed face (Reserved Font
// Name "Source") still carries that name, or if any font in out/ does.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as cheerio from 'cheerio';
import { FACES, OUT_DIR, collectSiteText } from './font-subset.mjs';
import { namesContaining, readNames } from './font-names.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'out');
if (!fs.existsSync(OUT)) {
  console.error('font coverage: out/ not found. Run `npm run build` first.');
  process.exit(1);
}
// fontverter (woff2 to sfnt) and harfbuzzjs (cmap reader) are subset-font's own dependencies:
// resolve them from there, so this works however npm lays out node_modules.
const fromSubsetFont = createRequire(createRequire(import.meta.url).resolve('subset-font'));
const fontverter = fromSubsetFont('fontverter');
const hb = await import(pathToFileURL(fromSubsetFont.resolve('harfbuzzjs')).href);

async function codepoints(buf) {
  const sfnt = await fontverter.convert(buf, 'sfnt');
  return new Set(new hb.Face(new hb.Blob(sfnt), 0).collectUnicodes());
}

function walk(dir, ext, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, ext, out);
    else if (entry.name.endsWith(ext)) out.push(p);
  }
  return out;
}

// character -> where it was seen (first place only, for the error message)
const needed = new Map();
const note = (text, where) => {
  for (const ch of text) if (!needed.has(ch)) needed.set(ch, where);
};

for (const file of walk(OUT, '.html')) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const $ = cheerio.load(fs.readFileSync(file, 'utf8'));
  $('script, style, template').remove();
  note($('body').text(), rel);
  $('body [alt], body [title], body [placeholder]').each((_, el) => {
    for (const a of ['alt', 'title', 'placeholder']) note($(el).attr(a) ?? '', rel);
  });
}
for (const file of walk(OUT, '.css')) {
  const css = fs.readFileSync(file, 'utf8');
  for (const m of css.matchAll(/content:\s*(['"])((?:\\.|(?!\1).)*)\1/g)) {
    note(m[2].replace(/\\([0-9a-f]{1,6})\s?/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16))), path.relative(ROOT, file));
  }
}
note(collectSiteText(), 'source text (scripts/font-subset.mjs)');

let failed = false;
for (const face of FACES) {
  const generated = path.join(OUT_DIR, face.file);
  if (!fs.existsSync(generated)) {
    console.error(`font coverage: ${path.relative(ROOT, generated)} is missing. Run \`node scripts/font-subset.mjs\`.`);
    failed = true;
    continue;
  }
  const source = await codepoints(fs.readFileSync(path.join(ROOT, face.source)));
  const subset = await codepoints(fs.readFileSync(generated));
  const missing = [...needed].filter(([ch]) => {
    const cp = ch.codePointAt(0);
    return cp >= 0x20 && source.has(cp) && !subset.has(cp);
  });
  if (missing.length) {
    failed = true;
    console.error(`font coverage: ${face.file} is missing ${missing.length} character(s) the page renders:`);
    for (const [ch, where] of missing.slice(0, 40)) {
      console.error(`  U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} ${JSON.stringify(ch)} (${where})`);
    }
    console.error('  Add the source of that text to collectSiteText() in scripts/font-subset.mjs and rebuild.');
  } else {
    console.log(`font coverage: ${face.file} covers all ${needed.size} rendered characters it can draw.`);
  }

  // Licence: the OFL text must ship with the font.
  const shippedLicence = path.join(OUT, path.relative(path.join(ROOT, 'public'), path.join(ROOT, face.licence)));
  if (!fs.existsSync(shippedLicence)) {
    failed = true;
    console.error(`font licence: ${path.relative(ROOT, shippedLicence)} is missing (from ${face.licence}).`);
  }

  // Renamed faces (Reserved Font Name): new family name, no "Source" outside the copyright and
  // licence records, and those records identical to the upstream font's.
  if (face.rename) {
    const sfnt = await fontverter.convert(fs.readFileSync(generated), 'sfnt');
    const names = readNames(sfnt);
    const upstream = readNames(fs.readFileSync(path.join(ROOT, face.source)));
    const problems = [];
    const family = names.filter((r) => r.nameID === 1);
    if (!family.length || !family.every((r) => r.text.startsWith(face.rename.family))) {
      problems.push(`family name (ID 1) is ${JSON.stringify(family.map((r) => r.text))}, expected "${face.rename.family}"`);
    }
    for (const r of namesContaining(sfnt, 'Source')) problems.push(`name ID ${r.nameID} still says ${JSON.stringify(r.text)}`);
    for (const id of [0, 13, 14]) {
      const want = upstream.filter((r) => r.nameID === id && r.platformID === 3).map((r) => r.text).join('|');
      const got = names.filter((r) => r.nameID === id && r.platformID === 3).map((r) => r.text).join('|');
      if (want !== got) problems.push(`name ID ${id} differs from the upstream font`);
    }
    if (problems.length) {
      failed = true;
      console.error(`font rename: ${face.file}:\n  ${problems.join('\n  ')}`);
    } else {
      console.log(`font rename: ${face.file} is "${face.rename.family}"; copyright and licence records kept.`);
    }
  }
}

// Whatever ships: no font in out/ may carry a reserved "Source" name outside copyright and licence.
for (const file of walk(OUT, '.woff2')) {
  const left = namesContaining(await fontverter.convert(fs.readFileSync(file), 'sfnt'), 'Source');
  if (left.length) {
    failed = true;
    console.error(`font rename: ${path.relative(ROOT, file)} ships with a "Source" name (ID ${left.map((r) => r.nameID).join(', ')}).`);
  }
}
// exitCode, not process.exit(): exiting while the wasm module's handles close trips a libuv assertion on Windows.
process.exitCode = failed ? 1 : 0;
