#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const SKIP = new Set(['tools', 'images', 'build', 'schemas', 'data', 'assets', 'node_modules']);
function walk(d, o = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.nojekyll') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, o); }
    else if (e.name.endsWith('.html')) o.push(path.relative(process.cwd(), p).replace(/\\/g, '/'));
  }
  return o;
}

for (const f of walk('.')) {
  let h = fs.readFileSync(f, 'utf8');
  const before = h;
  h = h.replace(/(\bsrc=["'])(\/images\/[^"']+)(["'])/g, (m, a, src, c) => {
    if (fs.existsSync(path.join(process.cwd(), src))) return m;
    const base = src.replace(/\.[a-z0-9]+$/i, '');
    for (const ext of ['.png', '.jpg', '.jpeg', '.webp', '.avif']) {
      if (fs.existsSync(path.join(process.cwd(), base + ext))) return a + base + ext + c;
    }
    console.log('unresolved: ' + f + ' -> ' + src);
    return m;
  });
  if (h !== before) { fs.writeFileSync(f, h, 'utf8'); console.log('fixed image path in ' + f); }
}