#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://pulseamericanews.com';
const SKIP = new Set(['public', 'tools', 'images', 'build', 'schemas', 'data', 'assets', 'node_modules']);

function walk(d, o = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.nojekyll') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, o); }
    else if (e.name.endsWith('.html')) o.push(path.relative(process.cwd(), p).replace(/\\/g, '/'));
  }
  return o;
}

const LD = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;

// any JSON-LD that is a bare object or array gets a @graph wrapper
for (const rel of walk('.')) {
  let h = fs.readFileSync(rel, 'utf8');
  const before = h;
  h = h.replace(LD, (m, body) => {
    let v;
    try { v = JSON.parse(body.trim()); } catch { return m; }
    if (v && v['@graph']) return m;
    const nodes = Array.isArray(v) ? v : [v];
    return '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 1) + '\n</script>';
  });
  if (h !== before) { fs.writeFileSync(rel, h, 'utf8'); console.log(rel + ': wrapped'); }
}

// lite page canonicalises to the wrong path
{
  const f = 'lite/usa/fha-flood-disclosure-rule-hud.html';
  if (fs.existsSync(f)) {
    let h = fs.readFileSync(f, 'utf8');
    h = h.replace(/(<link\s+rel=["']canonical["']\s+href=["'])[^"']*(["'])/i, '$1' + BASE + '/lite/usa/fha-flood-disclosure-rule-hud.html$2');
    fs.writeFileSync(f, h, 'utf8');
    console.log('lite canonical corrected');
  }
}

// sitemap: headline too short, description too short, no links
{
  const f = 'sitemap.html';
  if (fs.existsSync(f)) {
    let h = fs.readFileSync(f, 'utf8');
    h = h.replace(/"headline":"Sitemap"/g, '"headline":"Sitemap: every page on Pulse America News"');
    h = h.replace(/(<meta\s+name=["']description["']\s+content=["'])[^"']*(["'])/i,
      '$1A complete index of Pulse America News, grouped by section, so you can find any article, hub or policy page in one place, with sources.$2');
    if (!/class="related-inline"/.test(h)) {
      const p = '<p class="related-inline"><strong>Start here:</strong> <a href="/">Home</a> &middot; <a href="/world/">World</a> &middot; <a href="/usa/">US coverage</a></p>';
      h = /<\/main>/i.test(h) ? h.replace(/<\/main>/i, p + '\n</main>') : h.replace(/<\/body>/i, p + '\n</body>');
    }
    fs.writeFileSync(f, h, 'utf8');
    console.log('sitemap head and links repaired');
  }
}

// supreme-court still short of internal links
{
  const f = 'usa/supreme-court-immunity-ruling.html';
  if (fs.existsSync(f)) {
    let h = fs.readFileSync(f, 'utf8');
    if (!/class="related-inline"/.test(h)) {
      const p = '<p class="related-inline"><strong>Related:</strong> <a href="/usa/murder-conviction-without-body.html">Conviction without a body</a> &middot; <a href="/usa/naresh-bhatt-guilty-verdict.html">The Bhatt verdict</a> &middot; <a href="/usa/">All US coverage</a></p>';
      h = /<\/main>/i.test(h) ? h.replace(/<\/main>/i, p + '\n</main>') : h.replace(/<\/body>/i, p + '\n</body>');
      fs.writeFileSync(f, h, 'utf8');
      console.log('supreme-court links added');
    } else {
      console.log('supreme-court already has related links');
    }
  }
}

// usa/index relative flood links -> absolute
{
  const f = 'usa/index.html';
  if (fs.existsSync(f)) {
    let h = fs.readFileSync(f, 'utf8');
    const before = h;
    h = h.replace(/href="((?!\/|http)[a-z0-9-]+\.html)"/g, 'href="/usa/$1"');
    if (h !== before) { fs.writeFileSync(f, h, 'utf8'); console.log('usa/index relative links absolutised'); }
  }
}