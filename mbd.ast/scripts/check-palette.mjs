import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
function pages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = join(dir, e.name);
    return e.isDirectory() ? pages(p) : p.endsWith('.html') ? [p] : [];
  });
}
const htmlFiles = pages(dist);
assert.ok(htmlFiles.length >= 13, 'Archive output is missing');
const roles = ['bg', '1', '2', '3', '4', '5', 'blog'];
const fallback = ['#fb7185','#a78bfa','#4ade80','#facc15','#22d3ee','#c084fc','#34d399'];
let shared;
for (const p of htmlFiles) {
  const h = readFileSync(p,'utf8');
  assert.doesNotMatch(h, /var palette=|root\.style\.setProperty\('--mbd-/,
    p + ': old inline palette generator remains');
  const sheets = [...h.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)]
    .map(m=>m[1]);
  const matches = sheets.filter(url => readFileSync(join(dist,url),'utf8').includes('@function --mbd-pick'));
  assert.equal(matches.length,1,p+': native palette must be in a linked stylesheet exactly once');
  if (shared === undefined) shared=matches[0];
  assert.equal(matches[0],shared,p+': palette stylesheet must be shared across routes');
  const css = sheets.map(url=>readFileSync(join(dist,url),'utf8')).join('\n');
  assert.match(css, /@supports[^{}]*random\(/, 'Native palette must be feature-gated');
  for (let i=0;i<roles.length;i++) {
    const name='--mbd-'+roles[i];
    assert.ok(css.includes(name+':'),p+': missing '+name+' assignment');
    assert.ok(css.replace(/\s/g,'').includes('var('+name+','+fallback[i]+')'),p+': missing static fallback for '+name);
  }
}
console.log('Shared CSS palette contract passed on '+htmlFiles.length+' pages: '+shared);
