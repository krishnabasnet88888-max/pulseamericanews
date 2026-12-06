#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SKIP = new Set(['tools', 'images', 'build', 'schemas', 'data', 'assets', 'node_modules']);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.nojekyll') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, out); }
    else if (e.name.endsWith('.html')) out.push(path.relative(ROOT, p).replace(/\\/g, '/'));
  }
  return out;
}

for (const rel of walk(ROOT).sort()) {
  const abs = path.join(ROOT, rel);
  let html = fs.readFileSync(abs, 'utf8');
  const before = html;

  const body = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, (m) => ' '.repeat(m.length));
  const heads = [...body.matchAll(/<h([1-6])\b/gi)];
  if (heads.length > 1) {
    let prev = 0;
    const fixes = [];
    for (const m of heads) {
      const cur = Number(m[1]);
      const want = Math.min(prev + 1, 6);
      if (cur > want) fixes.push([m.index, cur, want]);
      prev = cur > want ? want : cur;
    }
    for (const [i, cur, want] of fixes.reverse()) {
      const open = html.slice(i, i + 6);
      html = html.slice(0, i) + open.replace(String(cur), String(want)) + html.slice(i + 6);
      const close = html.indexOf('</h' + cur + '>', i);
      if (close !== -1) html = html.slice(0, close) + '</h' + want + '>' + html.slice(close + 5);
    }
  }

  if (html !== before) fs.writeFileSync(abs, html, 'utf8');
}
console.log('heading levels normalised');