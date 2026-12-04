// Verify the shared branding contract on every generated HTML page.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const publicLogo = new URL('../public/favicon.svg', import.meta.url);
const builtLogo = new URL('favicon.svg', dist);
assert.deepEqual(readFileSync(builtLogo), readFileSync(publicLogo), 'Built logo differs from source');
const svg = readFileSync(builtLogo, 'utf8');
assert.match(svg, /viewBox="110 5 870 870"/, 'Expected square logo viewBox');
assert.doesNotMatch(svg, /<(?:script|image|text)\b|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i, 'Logo must be self-contained');

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? htmlFiles(path) : path.endsWith('.html') ? [path] : [];
  });
}
const pages = htmlFiles(dist.pathname);
assert.ok(pages.length >= 13, 'Expected the archive, homepage and error page');
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const header = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/i)?.[0] ?? '';
  const home = header.match(/<a\b[^>]*\bhref="\/"[^>]*>[\s\S]*?<\/a>/i)?.[0] ?? '';
  const img = home.match(/<img\b[^>]*>/i)?.[0] ?? '';
  assert.match(img, /\bsrc="\/favicon\.svg"/, page + ': shared home logo missing');
  assert.match(img, /\balt="MbD — Music by Date"/, page + ': logo accessible name missing');
  assert.match(img, /\bwidth="64"/, page + ': logo width missing');
  assert.match(img, /\bheight="64"/, page + ': logo height missing');
  assert.doesNotMatch(img, /\bloading="lazy"/, page + ': above-fold logo should not be lazy');
  const icon = html.match(/<link\b[^>]*\brel="icon"[^>]*>/i)?.[0] ?? '';
  assert.match(icon, /\bhref="\/favicon\.svg"/, page + ': favicon differs from header');
  assert.match(icon, /\btype="image\/svg\+xml"/, page + ': favicon MIME declaration missing');
}
console.log('Branding contract passed for ' + pages.length + ' HTML pages');
