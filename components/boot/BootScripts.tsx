import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The first two original inline scripts, plus the noscript fallback. They must run before the body
// is painted (reveal) and before DOMContentLoaded (deep links), so they are inline in <head>
// rather than React effects. The code is the original, read verbatim from the files next to this one.
const read = (file: string) => readFileSync(join(process.cwd(), 'components', 'boot', file), 'utf8');

export function BootScripts() {
  const reveal = read('reveal.js');
  const deepLink = read('deep-link.js');
  const noscriptCss = read('noscript.css');

  return (
    <>
      {/* Reveal once fonts are ready (or after 350 ms). Adds html.is-ready, which un-hides the body. */}
      <script dangerouslySetInnerHTML={{ __html: reveal }} />
      {/* Deep links: keep the #target pinned at the top while the page is still loading. */}
      <script dangerouslySetInnerHTML={{ __html: deepLink }} />
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: noscriptCss }} />
      </noscript>
    </>
  );
}
