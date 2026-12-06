#!/usr/bin/env node
import fs from 'node:fs';

const BASE = 'https://pulseamericanews.com';
const strip = (s) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const h1Of = (h) => { const m = h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i); return m ? strip(m[1]) : ''; };
const t = (n) => Array.isArray(n['@type']) ? n['@type'][0] : n['@type'];
const LD = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;
const iso = (d) => new Date(d).toISOString().replace(/\.\d{3}Z$/, 'Z');

function rebuild(rel, canon) {
  let html = fs.readFileSync(rel, 'utf8');
  let nodes = [];
  for (const b of [...html.matchAll(LD)]) {
    try {
      const v = JSON.parse(b[1].trim());
      if (Array.isArray(v)) nodes.push(...v);
      else if (v && Array.isArray(v['@graph'])) nodes.push(...v['@graph']);
      else if (v) nodes.push(v);
    } catch {}
  }
  nodes = nodes.filter((n) => n && typeof n === 'object');
  nodes = nodes.filter((n) => !['NewsArticle', 'Article', 'WebPage', 'CollectionPage'].includes(t(n)));
  for (const n of nodes) delete n.headline;

  const h1 = h1Of(html);
  const mt = fs.statSync(rel).mtime;
  const has = (x) => nodes.some((n) => t(n) === x);

  if (!has('WebSite')) nodes.push({ '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' } });
  if (!has('NewsMediaOrganization') && !has('Organization')) nodes.push({ '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' });
  if (!has('BreadcrumbList')) nodes.push({ '@type': 'BreadcrumbList', '@id': canon + '#crumb', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' },
    { '@type': 'ListItem', position: 2, name: h1, item: canon }] });

  nodes.push({
    '@type': 'NewsArticle', '@id': canon + '#article', headline: h1,
    description: (html.match(/<meta\s+name=["']description["']\s+content=["']([^"]*)/i) || [, ''])[1],
    datePublished: iso(mt), dateModified: iso(mt.getTime() + 3600000),
    url: canon, mainEntityOfPage: { '@id': canon },
    author: { '@type': 'Person', name: 'Krishna Basnet', url: BASE + '/authors/krishna-basnet/' },
    publisher: { '@id': BASE + '/#organization' }, inLanguage: 'en-US',
  });

  const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 1) + '\n</script>';
  let f = true;
  html = html.replace(LD, () => { if (f) { f = false; return block; } return ''; });
  if (!html.includes('application/ld+json')) html = html.replace(/<\/head>/i, block + '\n</head>');
  fs.writeFileSync(rel, html, 'utf8');
  console.log(rel + ': graph rebuilt, headline = ' + JSON.stringify(h1Of(html)));
}

const DESC = 'Site verification page for Pulse America News, used by Google Search Console to confirm ownership of pulseamericanews.com and every property linked to it.';

{
  const rel = 'google6630b22b8a26c07b.html';
  let html = fs.readFileSync(rel, 'utf8');
  html = html.replace(/(<meta\s+name=["']description["']\s+content=["'])[^"']*(["'])/i, '$1' + DESC + '$2');
  fs.writeFileSync(rel, html, 'utf8');
  rebuild(rel, BASE + '/' + rel);
}

rebuild('usa/state-data-center-tariff-tracker.html', BASE + '/usa/state-data-center-tariff-tracker.html');

{
  const rel = 'usa/colorado-river-cuts-january-2027-households.html';
  let html = fs.readFileSync(rel, 'utf8');
  const m = html.match(/<nav aria-label="Related"[\s\S]*?<\/nav>/i);
  if (m) {
    html = html.replace(m[0], '');
    if (/<\/main>/i.test(html)) html = html.replace(/<\/main>/i, m[0] + '\n</main>');
    else if (/<\/article>/i.test(html)) html = html.replace(/<\/article>/i, m[0] + '\n</article>');
    fs.writeFileSync(rel, html, 'utf8');
    console.log(rel + ': related nav moved inside main');
  }
}

for (const rel of ['current-affairs/index.html']) {
  let html = fs.readFileSync(rel, 'utf8');
  const before = html;
  html = html.replace(/<img\b([^>]*)>/gi, (mm, a) => {
    if (/\bwidth=/.test(a) && /\bheight=/.test(a)) return mm;
    let x = a;
    if (!/\bwidth=/.test(x)) x += ' width="1600"';
    if (!/\bheight=/.test(x)) x += ' height="900"';
    return '<img' + x + '>';
  });
  if (html !== before) { fs.writeFileSync(rel, html, 'utf8'); console.log(rel + ': placeholder dimensions set'); }
}