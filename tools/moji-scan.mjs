#!/usr/bin/env node
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const SKIP = new Set(['node_modules', '.git', '.vscode', 'images', 'tools']);

async function walk(dir, out = []) {
  let e;
  try { e = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const x of e) {
    if (SKIP.has(x.name)) continue;
    const p = path.join(dir, x.name);
    if (x.isDirectory()) await walk(p, out);
    else if (/\.(html|xml)$/i.test(x.name)) out.push(p);
  }
  return out;
}

for (const f of await walk('.')) {
  const h = await readFile(f, 'utf8');
  const hits = [];
  for (const m of h.matchAll(/[\u00C2\u00E2\u00C3]/g)) {
    hits.push(h.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, ' '));
  }
  if (hits.length) {
    console.log(`\n${f}  (${hits.length})`);
    for (const x of new Set(hits)) console.log('   ' + x);
  }
}