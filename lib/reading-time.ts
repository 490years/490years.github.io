import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Estimated reading time for the article, in whole minutes (230 words a minute, at least 1).
 * Counted at build time from the article text in legacy/index.html, so it costs nothing at runtime.
 */
export function readingMinutes(): number {
  const html = readFileSync(join(process.cwd(), 'legacy', 'index.html'), 'utf8');
  const start = html.indexOf('<main');
  const end = html.indexOf('</main>');
  const main = start >= 0 && end > start ? html.slice(start, end) : html;
  const text = main
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}
