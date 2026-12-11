#!/usr/bin/env node
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SKIP = new Set(['node_modules', '.git', '.vscode', 'images', 'tools']);

const MAP = [
  ['\u00E2\u20AC\u201D', '\u2014'], // em dash
  ['\u00E2\u20AC\u201C', '\u2013'], // en dash
  ['\u00E2\u20AC\u2122', '\u2019'], // right single
  ['\u00E2\u20AC\u0099', '\u2019'],
  ['\u00E2\u20AC\u0153', '\u201C'], // left double
  ['\u00E2\u20AC\u009C', '\u201C'],
  ['\u00E2\u20AC\u009D', '\u201D'],
  ['\u00C2\u00B7', '\u00B7'],       // middot
  ['\u00C3\u00A9', '\u00E9'],       // e acute
  ['\u00C2\u00A0', '\u00A0'],       // nbsp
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

const files = await walk('.');
let n = 0;
for (const f of files) {
  let h = await readFile(f, 'utf8');
  const before = h;
  for (const [from, to] of MAP) h = h.split(from).join(to);
  h = h.replace(/\u00C2(?=[\x20-\x7E])/g, ''); // stray Â before ASCII
  h = h.replace(/\u00E2\u20AC/g, '');           // unmapped prefix
  if (h !== before) { await writeFile(f, h); console.log('fixed', f); n++; }
}
console.log(`\n${n} files changed`);