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

const LD = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;

for (const rel of walk(ROOT).sort()) {
  const abs = path.join(ROOT, rel);
  let html = fs.readFileSync(abs, 'utf8');
  const before = html;

  let first = true;
  html = html.replace(/<img\b[^>]*>/gi, (tag) => {
    if (!first) return tag;
    first = false;
    let t = tag.replace(/\sloading="[^"]*"/i, '');
    t = t.replace(/\sfetchpriority="[^"]*"/i, '');
    return t.replace(/^<img/i, '<img fetchpriority="high" loading="eager"');
  });

  const blocks = [...html.matchAll(LD)];
  if (blocks.length) {
    let nodes = [];
    for (const b of blocks) {
      try {
        const v = JSON.parse(b[1].trim());
        if (Array.isArray(v)) nodes.push(...v);
        else if (v && Array.isArray(v['@graph'])) nodes.push(...v['@graph']);
        else if (v) nodes.push(v);
      } catch {}
    }
    nodes = nodes.filter((n) => n && typeof n === 'object');
    const hasArt = nodes.some((n) => ['NewsArticle', 'Article'].includes(n['@type']));
    if (!hasArt) for (const n of nodes) delete n.headline;
    const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 1) + '\n</script>';
    let f = true;
    html = html.replace(LD, () => { if (f) { f = false; return block; } return ''; });
  }

  if (html !== before) fs.writeFileSync(abs, html, 'utf8');
}
console.log('first image set to eager, hub headlines stripped');