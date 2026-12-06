#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BASE = 'https://pulseamericanews.com';

const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&mdash;': '\u2014', '&nbsp;': ' ', '&rsquo;': '\u2019' };
const dec = (s) => s.replace(/&[a-z#0-9]+;/gi, (m) => ENT[m.toLowerCase()] ?? m);
const strip = (s) => dec(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const h1Of = (h) => { const m = h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i); return m ? strip(m[1]) : ''; };
const titleOf = (h) => { const m = h.match(/<title>([\s\S]*?)<\/title>/i); return m ? strip(m[1]) : ''; };
const t = (n) => Array.isArray(n['@type']) ? n['@type'][0] : n['@type'];
const LD = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;

function canonicalFor(rel) {
  if (rel === 'index.html') return BASE + '/';
  if (rel.endsWith('/index.html')) return BASE + '/' + rel.slice(0, -'index.html'.length);
  return BASE + '/' + rel;
}

const VERIFY = 'google6630b22b8a26c07b.html';

if (fs.existsSync(VERIFY)) {
  const old = fs.readFileSync(VERIFY, 'utf8');
  const token = (old.match(/name="google-site-verification"\s+content="([^"]+)"/i) || [, ''])[1];
  const page = '<!DOCTYPE html>\n<html lang="en-US">\n<head>\n<meta charset="utf-8">\n'
    + '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
    + '<title>Pulse America News - site verification</title>\n'
    + '<meta name="description" content="Site verification page for Pulse America News, used by Google Search Console to confirm ownership of pulseamericanews.com.">\n'
    + '<meta name="robots" content="index,follow">\n'
    + '<link rel="canonical" href="' + BASE + '/' + VERIFY + '">\n'
    + (token ? '<meta name="google-site-verification" content="' + token + '">\n' : '')
    + '<link rel="stylesheet" href="/styles.css">\n</head>\n<body>\n'
    + '<h1>Pulse America News</h1>\n<p>Site verification page.</p>\n'
    + '<nav aria-label="Sections"><a href="/">Home</a> <a href="/usa/">USA</a> <a href="/world/">World</a></nav>\n'
    + '</body>\n</html>\n';
  fs.writeFileSync(VERIFY, page, 'utf8');
  console.log(VERIFY + ' rebuilt (token preserved: ' + (token ? 'yes' : 'no') + ')');
}

const FORCE = ['404.html', 'editorial-standardsa.html', 'sex-positions-guide.html', 'usa/data-center-threshold-calculator.html'];

const DESC404 = 'That page does not exist. Here is where to go next: the latest reporting, the section fronts, the search box, and how to tell us a link is broken.';

for (const rel of FORCE) {
  if (!fs.existsSync(rel)) continue;
  let html = fs.readFileSync(rel, 'utf8');

  if (rel === '404.html') {
    let seen = false;
    html = html.replace(/<meta\b[^>]*>/gi, (tag) => {
      if (!/\bname=["']description["']/i.test(tag)) return tag;
      if (seen) return '';
      seen = true;
      return '<meta name="description" content="' + DESC404 + '">';
    });
    if (!seen && /<\/head>/i.test(html)) html = html.replace(/<\/head>/i, '<meta name="description" content="' + DESC404 + '">\n</head>');
  }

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

  const h1 = h1Of(html) || titleOf(html);
  const canon = canonicalFor(rel);
  const mt = fs.statSync(rel).mtime;
  const iso = (d) => new Date(d).toISOString().replace(/\.\d{3}Z$/, 'Z');

  for (const n of nodes) delete n.headline;

  const has = (x) => nodes.some((n) => t(n) === x);
  if (!has('WebSite')) nodes.push({ '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' } });
  if (!has('NewsMediaOrganization') && !has('Organization')) nodes.push({ '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' });
  if (!has('BreadcrumbList')) {
    const seg = rel.includes('/') ? rel.split('/')[0] : '';
    const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' }];
    if (seg) items.push({ '@type': 'ListItem', position: 2, name: seg.toUpperCase(), item: BASE + '/' + seg + '/' });
    items.push({ '@type': 'ListItem', position: seg ? 3 : 2, name: h1, item: canon });
    nodes.push({ '@type': 'BreadcrumbList', '@id': canon + '#crumb', itemListElement: items });
  }

  nodes.push({
    '@type': 'NewsArticle',
    '@id': canon + '#article',
    headline: h1,
    description: (html.match(/<meta\s+name=["']description["']\s+content=["']([^"]*)/i) || [, ''])[1],
    datePublished: iso(mt),
    dateModified: iso(mt.getTime() + 3600000),
    url: canon,
    mainEntityOfPage: { '@id': canon },
    author: { '@type': 'Person', name: 'Krishna Basnet', url: BASE + '/authors/krishna-basnet/' },
    publisher: { '@id': BASE + '/#organization' },
    inLanguage: 'en-US',
  });

  const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 1) + '\n</script>';
  let f = true;
  if ([...html.matchAll(LD)].length) {
    html = html.replace(LD, () => { if (f) { f = false; return block; } return ''; });
  } else if (/<\/head>/i.test(html)) {
    html = html.replace(/<\/head>/i, block + '\n</head>');
  } else if (/<\/body>/i.test(html)) {
    html = html.replace(/<\/body>/i, block + '\n</body>');
  }

  fs.writeFileSync(rel, html, 'utf8');
  const head = h1Of(html);
  const out = JSON.parse(block.slice(block.indexOf('{'), block.lastIndexOf('}') + 1))['@graph'].find((n) => n['@type'] === 'NewsArticle').headline;
  console.log(rel + '\n  h1       = ' + JSON.stringify(head) + '\n  headline = ' + JSON.stringify(out) + '\n  match    = ' + (head === out));
}

const CR = 'usa/colorado-river-cuts-january-2027-households.html';
if (fs.existsSync(CR)) {
  let html = fs.readFileSync(CR, 'utf8');
  if (!/aria-label="Related"/.test(html)) {
    const items = [
      ['/usa/water-refugees-drought-home-prices.html', 'The Water Refugees: drought is moving US home prices'],
      ['/news/water-wars-article.html', 'Water Wars: the coming global crisis'],
      ['/usa/electricity-price-by-state.html', 'Electricity prices by state'],
    ].map(([u, x]) => '<li><a href="' + u + '">' + x + '</a></li>').join('');
    const nav = '<nav aria-label="Related" style="margin:2.5rem 0;padding-top:1rem;border-top:1px solid #d8d8d8"><strong style="display:block;margin-bottom:.5rem">Related</strong><ul style="margin:0;padding-left:1.1rem">' + items + '</ul></nav>';
    for (const anchor of [/<\/article>/i, /<\/main>/i, /<footer/i, /<\/body>/i]) {
      if (anchor.test(html)) { html = html.replace(anchor, nav + '\n' + anchor.source.replace(/[\\/]/g, '')); break; }
    }
    fs.writeFileSync(CR, html, 'utf8');
    console.log(CR + ' related nav inserted');
  } else {
    console.log(CR + ' related nav already present');
  }
}