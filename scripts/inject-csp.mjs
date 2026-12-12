// Post-build step (npm runs it after `next build`): adds a Content-Security-Policy meta tag and a referrer
// policy meta tag to every HTML file in out/.
//
// Why a post-build step: the script hashes depend on the built output (Next's inline RSC payloads change with
// every build), so the policy cannot be written by hand. It also cannot live in app/layout.tsx, because the meta
// tag would be serialised into the same payload it hashes.
//
// For each HTML file this script:
//   1. Parses the file with cheerio (parse5, the browser's HTML algorithm).
//   2. Hashes every executable inline <script> (no src, and a JavaScript or no type). Data blocks such as
//      application/ld+json are not executed, so they are not hashed.
//   3. Writes the CSP meta and <meta name="referrer" content="no-referrer"/> straight after <meta charSet>,
//      so they apply before any script.
//   4. Re-parses the result and FAILS if any executable inline script is not covered by a hash, if the tags
//      are not in the right place, or if an on* event-handler attribute is present (CSP blocks those too).
//
// Usage: node scripts/inject-csp.mjs [outDir]   (default: out/)
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] ? (isAbsolute(process.argv[2]) ? process.argv[2] : join(root, process.argv[2])) : join(root, 'out');

if (!existsSync(join(outDir, 'index.html'))) {
  console.error(`inject-csp: ${relative(root, outDir)}/index.html is missing. Run "npm run build" first.`);
  process.exit(1);
}

const CHARSET_META = '<meta charSet="utf-8"/>';
const CSP_META_RE = /<meta http-equiv="Content-Security-Policy" content="[^"]*"\/>/;
const REFERRER_META = '<meta name="referrer" content="no-referrer"/>';
const REFERRER_META_RE = /<meta name="referrer" content="[^"]*"\/>/;

const sha256 = (text) => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;

// Executable script types. A missing type means JavaScript, and so do the aliases a browser also runs.
const isExecutable = (type) =>
  type === undefined || /^(text|application)\/(x-)?(javascript|ecmascript|jscript)$|^module$/i.test(type.trim());

function inlineScripts($) {
  return $('script')
    .toArray()
    .filter((el) => !$(el).attr('src') && isExecutable($(el).attr('type')))
    .map((el) => $(el).text());
}

function buildCsp(hashes) {
  return [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

function listHtml(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return listHtml(full);
    return name.endsWith('.html') ? [full] : [];
  });
}

const files = listHtml(outDir);
let failed = false;

for (const file of files) {
  const label = relative(outDir, file).replaceAll('\\', '/');
  const original = readFileSync(file, 'utf8');

  // Make the step idempotent: drop tags from an earlier run before writing new ones.
  const html = original.replace(CSP_META_RE, '').replace(REFERRER_META_RE, '');

  const $ = cheerio.load(html);
  const hashes = [...new Set(inlineScripts($).map((text) => sha256(text)))];
  const csp = buildCsp(hashes);
  const tags = `<meta http-equiv="Content-Security-Policy" content="${csp}"/>${REFERRER_META}`;

  if (html.split(CHARSET_META).length !== 2) {
    console.error(`FAIL  ${label}: expected exactly one ${CHARSET_META}`);
    failed = true;
    continue;
  }
  const out = html.replace(CHARSET_META, CHARSET_META + tags);
  writeFileSync(file, out, 'utf8');

  // Verify the written file the way a browser will read it.
  const written = readFileSync(file, 'utf8');
  const $w = cheerio.load(written);
  const problems = [];

  const cspMetas = $w('meta[http-equiv="Content-Security-Policy"]').toArray();
  if (cspMetas.length !== 1) problems.push(`expected 1 CSP meta, found ${cspMetas.length}`);
  const cspHere = $w(cspMetas[0]).attr('content') ?? '';
  const allowed = new Set(
    (cspHere.match(/script-src ([^;]*)/)?.[1] ?? '').split(/\s+/).filter(Boolean)
  );

  for (const text of inlineScripts($w)) {
    if (!allowed.has(sha256(text))) problems.push(`inline script without a hash: ${text.slice(0, 60).replace(/\s+/g, ' ')}...`);
  }

  const cspIndex = written.indexOf(CHARSET_META + tags);
  const firstScript = written.indexOf('<script');
  if (cspIndex < 0) problems.push('CSP and referrer tags are not straight after the charset meta');
  else if (firstScript >= 0 && firstScript < cspIndex) problems.push('a <script> comes before the CSP meta');

  const handlers = $w('*').toArray().flatMap((el) =>
    Object.keys(el.attribs ?? {}).filter((a) => /^on/i.test(a)).map((a) => `${el.name}[${a}]`)
  );
  if (handlers.length) problems.push(`inline event handler attributes (blocked by this CSP): ${handlers.slice(0, 5).join(', ')}`);

  if (problems.length) {
    failed = true;
    console.error(`FAIL  ${label}`);
    for (const p of problems) console.error(`      - ${p}`);
  } else {
    console.log(`PASS  ${label}: ${hashes.length} inline script hash(es), CSP and referrer meta written`);
  }
}

if (failed) {
  console.error('\ninject-csp: the CSP is not valid for this build. Fix the inline script or handler, then rebuild.');
  process.exit(1);
}
console.log(`inject-csp: ${files.length} HTML file(s) done.`);
