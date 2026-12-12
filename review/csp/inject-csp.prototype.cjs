// Prototype of a post-build CSP injector: hashes every executable inline <script> per HTML file
// and inserts <meta http-equiv="Content-Security-Policy"> + <meta name="referrer"> right after <meta charset>.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const dir = process.argv[2]; const styleMode = process.argv[3] || 'unsafe-inline'; const dropOne = process.argv[4] === 'drop';
const sha = (s) => `'sha256-${crypto.createHash('sha256').update(s, 'utf8').digest('base64')}'`;
for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.html'))) {
  const p = path.join(dir, f); let html = fs.readFileSync(p, 'utf8');
  const hashes = new Set();
  for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1] || ''; const body = m[2];
    if (/\ssrc=/.test(attrs)) continue;
    const type = (attrs.match(/type="([^"]*)"/) || [])[1];
    if (type && !/javascript|module/.test(type)) continue; // data blocks (ld+json) are not executed
    hashes.add(sha(body));
  }
  let list = [...hashes]; if (dropOne) list = list.filter((h, i) => i !== 0);
  const styleSrc = styleMode === 'hashes'
    ? `style-src 'self' 'unsafe-hashes' ${sha('max-width:100%;height:auto;display:block;margin:0 auto')} ${sha('text-align:center')}`
    : `style-src 'self' 'unsafe-inline'`;
  const csp = [
    `default-src 'self'`, `script-src 'self' ${list.join(' ')}`, styleSrc,
    `img-src 'self'`, `font-src 'self'`, `connect-src 'self'`, `manifest-src 'self'`,
    `object-src 'none'`, `base-uri 'self'`, `form-action 'none'`, `upgrade-insecure-requests`,
  ].join('; ');
  const tag = `<meta http-equiv="Content-Security-Policy" content="${csp}"/><meta name="referrer" content="no-referrer"/>`;
  const re = /<meta charSet="utf-8"\/>/;
  if (!re.test(html)) throw new Error('no charset meta in ' + f);
  html = html.replace(re, (m) => m + tag);
  fs.writeFileSync(p, html);
  console.log(f, 'inline scripts hashed:', hashes.size, 'csp length', csp.length);
  if (f === 'index.html') fs.writeFileSync(path.join(dir, '..', 'csp-index.txt'), csp);
}
