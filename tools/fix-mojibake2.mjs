#!/usr/bin/env node
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SKIP = new Set(['node_modules', '.git', '.vscode', 'images', 'tools']);

const MAP = [
  ['\u00C3\u00A2\u20AC\u201A\u00AC\u201D', '\u2014'],
  ['\u00C3\u00A2\u20AC\u201A\u00AC\u0153', '\u201C'],
  ['\u00C3\u00A2\u20AC\u201A\u00AC\u2122', '\u2019'],
  ['\u00C2\u00A9', '\u00A9'],
  ['\u00E2\u2013\u00B8', '\u25B8'],
  ['\u00E2\u2014\u2020', '\u25C6'],
  ['\u00E2\u2014\u2039', '\u25CB'],
  ['\u00E2\u2014', '\u25CF'],
];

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

let n = 0;
for (const f of await walk('.')) {
  let h = await readFile(f, 'utf8');
  const before = h;
  for (const [from, to] of MAP) h = h.split(from).join(to);
  if (h !== before) { await writeFile(f, h); console.log('fixed', f); n++; }
}
console.log(`\n${n} files changed`);