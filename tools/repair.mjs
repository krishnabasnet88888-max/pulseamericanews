#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://pulseamericanews.com';
const SKIP = new Set(['tools', 'public', 'images', 'build', 'schemas', 'data', 'assets', 'node_modules']);

function walk(d, o = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.nojekyll') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, o); }
    else if (e.name.endsWith('.html')) o.push(path.relative(process.cwd(), p).replace(/\\/g, '/'));
  }
  return o;
}

const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&mdash;': '\u2014', '&nbsp;': ' ', '&rsquo;': '\u2019' };
const dec = (s) => s.replace(/&[a-z#0-9]+;/gi, (m) => ENT[m.toLowerCase()] ?? m);
const strip = (s) => dec(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const h1Of = (h) => { const m = h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i); return m ? strip(m[1]) : ''; };
const titleOf = (h) => { const m = h.match(/<title>([\s\S]*?)<\/title>/i); return m ? strip(m[1]) : ''; };
const LD = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;

function trim(s, max) {
  if (s.length <= max) return s;
  let c = s.slice(0, max - 1);
  const sp = c.lastIndexOf(' ');
  if (sp > max * 0.6) c = c.slice(0, sp);
  return c.replace(/[\s,;:\u2014\u2013-]+$/, '').replace(/\s+[a-z]{1,3}$/, '');
}

function canonFor(rel) {
  if (rel === 'index.html') return BASE + '/';
  if (rel.endsWith('/index.html')) return BASE + '/' + rel.slice(0, -'index.html'.length);
  return BASE + '/' + rel;
}

let fixed = 0;

for (const rel of walk('.').sort()) {
  let h = fs.readFileSync(rel, 'utf8');
  const before = h;

  h = h.replace(/<title>([\s\S]*?)<\/title>/i, (m, t) => {
    const p = strip(t);
    return p.length <= 60 ? m : '<title>' + trim(p, 60) + '</title>';
  });

  h = h.replace(/<meta\b[^>]*>/gi, (tag) => {
    if (!/\bname=["']description["']/i.test(tag)) return tag;
    const c = (tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i) || [, ''])[1] ?? '';
    if (c.length <= 160) return tag;
    return '<meta name="description" content="' + trim(dec(c), 158).replace(/"/g, '&quot;') + '">';
  });

  const want = canonFor(rel);
  h = h.replace(/(<link\s+rel=["']canonical["']\s+href=["'])([^"']*)(["'])/i, (m, a, b, c) =>
    b === want ? m : a + want + c);

  if (h !== before) { fs.writeFileSync(rel, h, 'utf8'); fixed++; }
}

// Canada page canonicalised to /uk/
{
  const f = 'world/canada/cmhc-vs-fha-flood.html';
  if (fs.existsSync(f)) {
    let h = fs.readFileSync(f, 'utf8');
    h = h.replace(/(<link\s+rel=["']canonical["']\s+href=["'])[^"']*(["'])/i, '$1' + BASE + '/world/canada/cmhc-vs-fha-flood.html$2');
    fs.writeFileSync(f, h, 'utf8');
    console.log('canada canonical corrected');
  }
}

// data-center-threshold-calculator lost its whole head
{
  const f = 'usa/data-center-threshold-calculator.html';
  if (fs.existsSync(f)) {
    let h = fs.readFileSync(f, 'utf8');
    const canon = BASE + '/usa/data-center-threshold-calculator.html';
    const head = '<meta charset="UTF-8">\n'
      + '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
      + '<title>Data Center Threshold Calculator: Federal vs State</title>\n'
      + '<meta name="description" content="Enter a project size and a state. See whether the dead federal bill or an active state tariff would have covered it. Every threshold sourced.">\n'
      + '<link rel="canonical" href="' + canon + '">\n'
      + '<meta name="robots" content="index, follow, max-image-preview:large">\n';
    if (!/<title>/i.test(h)) h = h.replace(/<head[^>]*>/i, (m) => m + '\n' + head);
    if (!/<h1\b/i.test(h)) h = h.replace(/<main[^>]*>/i, (m) => m + '\n<h1>Data center threshold calculator</h1>');
    if (!/application\/ld\+json/i.test(h)) {
      const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': [
        { '@type': 'NewsArticle', '@id': canon + '#article', headline: 'Data center threshold calculator', datePublished: '2026-11-15T09:00:00-05:00', dateModified: '2026-12-06T09:00:00-05:00', url: canon, mainEntityOfPage: { '@id': canon }, author: { '@type': 'Person', name: 'Krishna Basnet', url: BASE + '/authors/krishna-basnet/' }, publisher: { '@id': BASE + '/#organization' } },
        { '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' },
        { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' } },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' },
          { '@type': 'ListItem', position: 2, name: 'USA', item: BASE + '/usa/' },
          { '@type': 'ListItem', position: 3, name: 'Threshold calculator', item: canon }] }
      ] }, null, 1) + '\n</script>';
      h = h.replace(/<\/head>/i, block + '\n</head>');
    }
    if (!/aria-label="Related"/.test(h)) {
      const p = '<p class="related-inline"><strong>Related:</strong> <a href="/usa/state-data-center-tariff-tracker.html">State tariff tracker</a> &middot; <a href="/usa/data-center-electric-bill-who-pays.html">Who pays instead</a> &middot; <a href="/usa/electricity-price-by-state.html">Electricity prices by state</a></p>';
      h = /<\/main>/i.test(h) ? h.replace(/<\/main>/i, p + '\n</main>') : h.replace(/<\/body>/i, p + '\n</body>');
    }
    fs.writeFileSync(f, h, 'utf8');
    console.log('data-center-threshold-calculator head rebuilt');
  }
}

console.log(fixed + ' pages trimmed / canonicalised');