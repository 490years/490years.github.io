// Fidelity gate: compares the original article (legacy/index.html) with the built site (out/index.html).
//
// Checks, each as an ordered list (so a dropped duplicate is caught):
//   1. visible text, as ordered runs of text (scripts, styles and noscript removed, whitespace collapsed)
//   2. every id in <body>
//   3. every <a href> in <body>
//   4. every image: src, alt, and the attribution (.ref) text of its block
//   5. every Hebrew span ([lang="he"] or .hebrew): dir, lang and text
//   6. head: title, every meta name/property, canonical, icons, and the JSON-LD (deep-equal)
//
// Any difference that is not listed in fidelity-allowlist.json fails the check (exit code 1).
// Allowlist additions are for legal notices and credits that are meant to be new. Each entry is an exact string.
//
// Run with: npm run build && npm run check:fidelity
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const legacyPath = join(root, 'legacy', 'index.html');
const builtPath = join(root, 'out', 'index.html');
const allowlistPath = join(root, 'fidelity-allowlist.json');

if (!existsSync(builtPath)) {
  console.error(`fidelity: ${builtPath} is missing. Run "npm run build" first.`);
  process.exit(1);
}

const allowlist = existsSync(allowlistPath) ? JSON.parse(readFileSync(allowlistPath, 'utf8')) : {};
const allowed = (key) => new Set(allowlist[key] ?? []);

const legacy = cheerio.load(readFileSync(legacyPath, 'utf8'));
const built = cheerio.load(readFileSync(builtPath, 'utf8'));

const norm = (s) => (s ?? '').replace(/\s+/g, ' ').trim();
const SKIP = new Set(['script', 'style', 'noscript', 'template']);

// ---------- extraction ----------

/** Ordered visible text runs. Adjacent text is joined; element boundaries end a run. */
function textRuns($, rootNode) {
  const runs = [];
  let buf = null;
  const flush = () => {
    if (buf !== null) {
      const t = norm(buf);
      if (t) runs.push(t);
      buf = null;
    }
  };
  const walk = (node) => {
    for (const child of node.children || []) {
      if (child.type === 'text') {
        buf = (buf ?? '') + child.data;
      } else if (child.type === 'comment' || child.type === 'directive') {
        // invisible; keep the current run going
      } else if (child.type === 'tag' || child.type === 'script' || child.type === 'style') {
        flush();
        if (!SKIP.has(child.name)) walk(child);
        flush();
      }
    }
  };
  walk(rootNode);
  flush();
  return runs;
}

function bodyIds($) {
  return $('body [id]').not('script').toArray().map((el) => $(el).attr('id'));
}

function bodyHrefs($) {
  return $('body a[href]').toArray().map((el) => $(el).attr('href'));
}

function images($) {
  return $('body img').toArray().map((el) => {
    const img = $(el);
    const block = img.closest('.dss-block');
    const scope = block.length ? block : img.closest('section');
    const credit = scope
      .find('.ref')
      .toArray()
      .map((r) => norm($(r).text()))
      .join(' | ');
    const src = (img.attr('src') ?? '').replace(/^\//, '');
    return `${src}\u0001${img.attr('alt') ?? ''}\u0001${credit}`;
  });
}

function hebrew($) {
  return $('body')
    .find('[lang="he"], .hebrew')
    .toArray()
    .map((el) => `${$(el).attr('dir') ?? ''}\u0001${$(el).attr('lang') ?? ''}\u0001${norm($(el).text())}`);
}

function normMetaValue(v) {
  return v.replace(/(\d+)\.0+(?!\d)/g, '$1');
}

function headMap($) {
  const map = {};
  // <meta http-equiv> (the injected CSP) is keyed as http-equiv:<name>, so it can be allowlisted by key.
  $('head meta').each((_, el) => {
    const httpEquiv = $(el).attr('http-equiv');
    const key = $(el).attr('name') || $(el).attr('property') || (httpEquiv ? `http-equiv:${httpEquiv}` : undefined);
    if (!key) return;
    // Numbers are compared by value, so initial-scale=1.0 and initial-scale=1 are the same.
    map[`meta:${key}`] = normMetaValue($(el).attr('content') ?? '');
  });
  map['title'] = norm($('head title').text());
  map['link:canonical'] = $('head link[rel="canonical"]').attr('href') ?? '';
  $('head link[rel="icon"]').each((_, el) => {
    map[`link:icon:${$(el).attr('href')}`] = $(el).attr('sizes') ?? '';
  });
  map['link:apple-touch-icon'] = $('head link[rel="apple-touch-icon"]').attr('href') ?? '';
  return map;
}

function stable(value) {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stable(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

// ---------- diffing ----------

/** Ordered diff: returns the items only in `a` (removed) and only in `b` (added). Trims the common ends first, so it is fast. */
function orderedDiff(a, b) {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length, endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);
  if (midA.length === 0 && midB.length === 0) return { removed: [], added: [] };

  // LCS on the middle section (small in practice).
  const n = midA.length, m = midB.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = midA[i] === midB[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const removed = [], added = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (midA[i] === midB[j]) {
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      removed.push({ at: start + i, value: midA[i] });
      i++;
    } else {
      added.push({ at: start + j, value: midB[j] });
      j++;
    }
  }
  while (i < n) removed.push({ at: start + i, value: midA[i++] });
  while (j < m) added.push({ at: start + j, value: midB[j++] });
  return { removed, added };
}

// ---------- run the checks ----------

const failures = [];
const report = (label, { removed, added }, allowAdd, allowRemove) => {
  const badRemoved = removed.filter((r) => !allowRemove.has(r.value));
  const badAdded = added.filter((a) => !allowAdd.has(a.value));
  const okCount = removed.length - badRemoved.length + added.length - badAdded.length;
  const status = badRemoved.length + badAdded.length === 0 ? 'PASS' : 'FAIL';
  console.log(`${status}  ${label}${okCount ? `  (${okCount} allowlisted)` : ''}`);
  for (const r of badRemoved) failures.push(`${label}: MISSING from out/: ${JSON.stringify(r.value).slice(0, 240)}`);
  for (const a of badAdded) failures.push(`${label}: EXTRA in out/: ${JSON.stringify(a.value).slice(0, 240)}`);
};

const legacyBody = legacy('body').get(0);
const builtBody = built('body').get(0);

report(
  'visible text (ordered runs)',
  orderedDiff(textRuns(legacy, legacyBody), textRuns(built, builtBody)),
  allowed('textAdded'),
  allowed('textRemoved')
);
report('ids', orderedDiff(bodyIds(legacy), bodyIds(built)), allowed('idsAdded'), allowed('idsRemoved'));
report('hrefs (a[href])', orderedDiff(bodyHrefs(legacy), bodyHrefs(built)), allowed('hrefsAdded'), allowed('hrefsRemoved'));
report('images: src, alt, credit', orderedDiff(images(legacy), images(built)), allowed('imagesAdded'), allowed('imagesRemoved'));
report('Hebrew spans', orderedDiff(hebrew(legacy), hebrew(built)), allowed('hebrewAdded'), allowed('hebrewRemoved'));

{
  const a = headMap(legacy), b = headMap(built);
  const allowAdd = allowed('headAdded'), allowRemove = allowed('headRemoved');
  const lines = [];
  for (const key of Object.keys(a)) {
    if (!(key in b)) lines.push({ kind: 'removed', key, value: a[key] });
    else if (b[key] !== a[key]) lines.push({ kind: 'changed', key, value: `${a[key]} -> ${b[key]}` });
  }
  for (const key of Object.keys(b)) if (!(key in a)) lines.push({ kind: 'added', key, value: b[key] });
  const bad = lines.filter((l) => !allowAdd.has(l.key) && !allowRemove.has(l.key));
  console.log(`${bad.length ? 'FAIL' : 'PASS'}  head: title, meta, canonical, icons`);
  for (const l of bad) failures.push(`head ${l.kind} ${l.key}: ${String(l.value).slice(0, 240)}`);
}

// Head inline code: the reveal and deep-link scripts, and the no-JS <noscript> fallback.
// If these go missing, the page stays blank with JavaScript off, so they are checked as ordered lists.
const headInline = ($) => ({
  scripts: $('head script')
    .toArray()
    .filter((el) => !$(el).attr('src') && $(el).attr('type') !== 'application/ld+json')
    .map((el) => norm($(el).text())),
  noscript: $('head noscript').toArray().map((el) => norm($(el).text())),
});
{
  const a = headInline(legacy), b = headInline(built);
  report('head inline scripts (reveal, deep link)', orderedDiff(a.scripts, b.scripts), allowed('headScriptsAdded'), allowed('headScriptsRemoved'));
  report('head <noscript> fallback', orderedDiff(a.noscript, b.noscript), allowed('headNoscriptAdded'), allowed('headNoscriptRemoved'));
}

{
  const a = JSON.parse(legacy('head script[type="application/ld+json"]').text());
  const b = JSON.parse(built('head script[type="application/ld+json"]').text());
  const same = stable(a) === stable(b);
  console.log(`${same ? 'PASS' : 'FAIL'}  JSON-LD (deep equal)`);
  if (!same) failures.push('JSON-LD differs between legacy/ and out/');
}

// Legal requirement: the built site must not call Google Fonts. Scan every built HTML, CSS and JS file in out/.
{
  const outDir = join(root, 'out');
  const banned = /fonts\.googleapis\.com|fonts\.gstatic\.com/;
  const hits = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(html|txt|css|js|json)$/.test(name) && banned.test(readFileSync(full, 'utf8'))) hits.push(full.slice(root.length + 1));
    }
  };
  walk(outDir);
  console.log(`${hits.length ? 'FAIL' : 'PASS'}  no Google Fonts requests in out/`);
  for (const h of hits) failures.push(`Google Fonts reference found in ${h}`);
}

if (failures.length) {
  console.log(`\n${failures.length} difference(s):`);
  for (const f of failures) console.log(`  - ${f}`);
  console.log('\nFix the port, or add an exact entry to fidelity-allowlist.json if the difference is intended.');
  process.exit(1);
}

console.log('\nfidelity: zero diffs. out/ matches legacy/index.html.');
