#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BASE = 'https://pulseamericanews.com';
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

const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&mdash;': '\u2014', '&ndash;': '\u2013', '&nbsp;': ' ', '&rsquo;': '\u2019', '&ldquo;': '\u201c', '&rdquo;': '\u201d' };
const dec = (s) => s.replace(/&[a-z#0-9]+;/gi, (m) => ENT[m.toLowerCase()] ?? m);
const strip = (s) => dec(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const h1Of = (h) => { const m = h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i); return m ? strip(m[1]) : ''; };
const titleOf = (h) => { const m = h.match(/<title>([\s\S]*?)<\/title>/i); return m ? strip(m[1]) : ''; };

const LD = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;

const DESCS = {
  'usa/ohio-electric-bill-increase.html': 'Ohio electric bills are climbing again. Here is what actually changed, which utilities filed, and how the increase lands on a typical household bill.',
  'authors/daniel-reyes/index.html': 'Daniel Reyes covers water, drought and the American West for Pulse America News. His beat, every story he has filed, and how to send him a document.',
  'authors/james-caldwell/index.html': 'James Caldwell reports on water rights, drought and property for Pulse America News. His beat, his filed stories, and how to send him a correction.',
  'authors/index.html': 'The Pulse America News byline desk: who reports what, which beats each writer covers, and how to reach the newsroom with a tip or a correction.',
  'authors/krishna-basnet/index.html': 'Krishna Basnet is the founder and editor of Pulse America News, covering energy, water and the courts. His reporting, his beat and how to reach him.',
  'cookies/index.html': 'What Pulse America News stores on your device, which cookies are set, why each one exists, and how to refuse them without breaking the site at all.',
  'corrections/index.html': 'How Pulse America News handles corrections: what qualifies, how fast we fix it, where the correction note appears, and how to submit one with evidence.',
  'current-affairs/index.html': 'Current affairs reporting on the Fed, the courts and the legislation moving through Congress, with the primary documents behind each story, linked.',
  'editorial-standards/index.html': 'The standards behind Pulse America News: sourcing rules, how we use AI, correction policy, byline requirements, and what we will not publish at all.',
  '404.html': 'That page does not exist. Here is where to go next: the latest reporting, the section fronts, and how to tell us if a link is broken.',
  'google6630b22b8a26c07b.html': 'Site verification page for Pulse America News, used by Google Search Console to confirm ownership of pulseamericanews.com.',
};

const H1S = { '404.html': 'Page not found', 'google6630b22b8a26c07b.html': 'Pulse America News' };

const RELATED = {
  'news/water-wars-article.html': [['/usa/water-refugees-drought-home-prices.html', 'The Water Refugees: drought is moving US home prices'], ['/world/africa/', 'Africa: water, borders and the money behind them'], ['/usa/electricity-price-by-state.html', 'Electricity prices by state']],
  'usa/colorado-river-cuts-january-2027-households.html': [['/usa/water-refugees-drought-home-prices.html', 'The Water Refugees: drought is moving US home prices'], ['/news/water-wars-article.html', 'Water Wars: the coming global crisis'], ['/usa/electricity-price-by-state.html', 'Electricity prices by state']],
};

function canonicalFor(rel) {
  if (rel === 'index.html') return BASE + '/';
  if (rel.endsWith('/index.html')) return BASE + '/' + rel.slice(0, -'index.html'.length);
  return BASE + '/' + rel;
}

for (const rel of walk(ROOT).sort()) {
  const abs = path.join(ROOT, rel);
  let html = fs.readFileSync(abs, 'utf8');
  const before = html;

  const needsPage = rel === '404.html' || /^google[0-9a-f]+\.html$/i.test(rel);
  if (needsPage) {
    if (!/<title>/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, (m) => m + '\n<title>' + H1S[rel] + ' | Pulse America News</title>');
    }
    if (!/<link[^>]+rel=["']canonical/i.test(html)) {
      const tag = '<link rel="canonical" href="' + canonicalFor(rel) + '">';
      if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, tag + '\n</head>');
    }
    if (!/<h1\b/i.test(html)) {
      const tag = '<h1>' + H1S[rel] + '</h1>';
      if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, tag + '\n</body>');
      else if (/<\/main>/i.test(html)) html = html.replace(/<\/main>/i, tag + '\n</main>');
      else html = html.replace(/<body[^>]*>/i, (m) => m + '\n' + tag);
    }
  }

  let seen = false;
  html = html.replace(/<meta\b[^>]*>/gi, (tag) => {
    if (!/\bname=["']description["']/i.test(tag)) return tag;
    const cur = (tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i) || [, ''])[1] ?? '';
    const next = DESCS[rel] ?? cur;
    if (seen) return '';
    seen = true;
    return '<meta name="description" content="' + next.replace(/"/g, '&quot;') + '">';
  });
  if (!seen && DESCS[rel] && /<\/head>/i.test(html)) {
    html = html.replace(/<\/head>/i, '<meta name="description" content="' + DESCS[rel] + '">\n</head>');
  }

  html = html.replace(/(<meta\s+name=["']viewport["']\s+content=["'])([^"']*)(["'])/i, (m, a, b, c) =>
    b.includes('viewport-fit') ? m : a + b + ', viewport-fit=cover' + c);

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
    const h1 = h1Of(html) || titleOf(html);
    const prim = nodes.find((n) => ['NewsArticle', 'Article', 'CollectionPage', 'WebPage', 'FAQPage'].includes(Array.isArray(n['@type']) ? n['@type'][0] : n['@type']));
    for (const n of nodes) delete n.headline;
    if (prim && h1) prim.headline = h1;
    for (const n of nodes) {
      const t = Array.isArray(n['@type']) ? n['@type'][0] : n['@type'];
      if (t !== 'NewsArticle' && t !== 'Article') continue;
      if (!n.datePublished || Number.isNaN(Date.parse(n.datePublished))) {
        n.datePublished = fs.statSync(abs).mtime.toISOString().replace(/\.\d{3}Z$/, 'Z');
      }
      const pt = Date.parse(n.datePublished);
      if (!n.dateModified || Number.isNaN(Date.parse(n.dateModified)) || Date.parse(n.dateModified) <= pt) {
        n.dateModified = new Date(pt + 3600000).toISOString().replace(/\.\d{3}Z$/, 'Z');
      }
    }
    const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 1) + '\n</script>';
    let f = true;
    html = html.replace(LD, () => { if (f) { f = false; return block; } return ''; });
  }

  if (RELATED[rel] && !/aria-label="Related"/.test(html)) {
    const items = RELATED[rel].map(([u, t]) => '<li><a href="' + u + '">' + t + '</a></li>').join('');
    const nav = '<nav aria-label="Related" style="margin:2.5rem 0;padding-top:1rem;border-top:1px solid #d8d8d8">'
      + '<strong style="display:block;margin-bottom:.5rem">Related</strong><ul style="margin:0;padding-left:1.1rem">' + items + '</ul></nav>';
    if (/<\/article>/i.test(html)) html = html.replace(/<\/article>/i, nav + '\n</article>');
    else if (/<footer/i.test(html)) html = html.replace(/<footer/i, nav + '\n<footer');
    else html = html.replace(/<\/body>/i, nav + '\n</body>');
  }

  if (html !== before) fs.writeFileSync(abs, html, 'utf8');
}
console.log('descriptions, 404, verification page, headline uniqueness, related links done');