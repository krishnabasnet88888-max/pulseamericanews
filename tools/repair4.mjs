#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://pulseamericanews.com';
const LT = String.fromCharCode(60);
const GT = '>';
const SKIP = new Set(['public','tools','images','build','schemas','data','assets','node_modules']);

function walk(d, o = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.nojekyll') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, o); }
    else if (e.name.endsWith('.html')) o.push(path.relative(process.cwd(), p).replace(/\\/g, '/'));
  }
  return o;
}

const LD = new RegExp(LT + 'script\\b[^' + GT + ']*application/ld\\+json[^' + GT + ']*' + GT + '[\\s\\S]*?' + LT + '/script' + GT, 'gi');
const RE_H1 = new RegExp(LT + 'h1[^' + GT + ']*' + GT + '([\\s\\S]*?)' + LT + '/h1' + GT, 'i');
const RE_TITLE = new RegExp(LT + 'title' + GT + '([\\s\\S]*?)' + LT + '/title' + GT, 'i');
const RE_DESC = new RegExp('name=["\']description["\'][^' + GT + ']*content=["\']([^"\']*)', 'i');
const RE_CANON = new RegExp('rel=["\']canonical["\'][^' + GT + ']*href=["\']([^"\']+)', 'i');
const HEAD_END = new RegExp(LT + '/head' + GT, 'i');
const TAGS = new RegExp(LT + '[^' + GT + ']+' + GT, 'g');

const txt = (h, re, d = '') => { const m = h.match(re); return m ? m[1].replace(TAGS, '').replace(/\s+/g, ' ').trim() : d; };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rep = (h, from, to) => h.replace(new RegExp(esc(from) + '(?!\\.html)(?![\\w-])', 'g'), to);

// 1. sitemap text
{
  const f = 'sitemap.html';
  let h = fs.readFileSync(f, 'utf8');
  const H1 = 'Sitemap: every page on Pulse America News';
  const D = 'A complete index of every page on Pulse America News, grouped by section, so you can find any article, hub or policy page in one place, with sources and dates.';
  h = h.replace(new RegExp(LT + 'h1[^' + GT + ']*' + GT + '[\\s\\S]*?' + LT + '/h1' + GT, 'i'), LT + 'h1' + GT + H1 + LT + '/h1' + GT);
  h = h.replace(new RegExp('(' + LT + 'meta\\s+name=["\']description["\']\\s+content=["\'])[^"\']*(["\'])', 'i'), '$1' + D + '$2');
  fs.writeFileSync(f, h, 'utf8');
  console.log('sitemap: h1 + description set (' + D.length + ' chars)');
}

// 2. rebuild graphs on the four broken pages
for (const rel of ['au/lmi-vs-fha-flood.html','uk/cmhc-vs-fha-flood.html','world/canada/cmhc-vs-fha-flood.html','sitemap.html']) {
  let h = fs.readFileSync(rel, 'utf8');
  const title = txt(h, RE_TITLE, 'Pulse America News');
  const h1 = txt(h, RE_H1, title);
  const desc = txt(h, RE_DESC, 'Coverage from Pulse America News.');
  const canon = (h.match(RE_CANON) || [, ''])[1] || (BASE + '/' + rel);
  const dp = (h.match(/"datePublished"\s*:\s*"([^"]+)"/) || [, '2026-11-15T09:00:00-05:00'])[1];
  const dm = (h.match(/"dateModified"\s*:\s*"([^"]+)"/) || [, '2026-12-06T12:00:00-05:00'])[1];
  const crumb = rel.startsWith('world/') ? 'World' : rel.startsWith('au/') ? 'Australia' : rel.startsWith('uk/') ? 'United Kingdom' : 'Sitemap';
  const crumbUrl = rel.startsWith('world/') ? BASE + '/world/' : rel.startsWith('au/') ? BASE + '/au/' : rel.startsWith('uk/') ? BASE + '/uk/' : BASE + '/sitemap.html';
  const graph = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'NewsArticle', '@id': canon + '#article', headline: h1, description: desc, datePublished: dp, dateModified: dm, url: canon, mainEntityOfPage: { '@id': canon }, inLanguage: 'en-US', author: { '@type': 'Person', name: 'Krishna Basnet', url: BASE + '/authors/krishna-basnet/' }, publisher: { '@id': BASE + '/#organization' }, isPartOf: { '@id': BASE + '/#website' } },
    { '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', logo: { '@type': 'ImageObject', url: BASE + '/images/logo.png' }, email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' },
    { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' } },
    { '@type': 'BreadcrumbList', '@id': canon + '#breadcrumb', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: crumb, item: crumbUrl },
      { '@type': 'ListItem', position: 3, name: h1, item: canon } ] }
  ] };
  const block = LT + 'script type="application/ld+json"' + GT + '\n' + JSON.stringify(graph, null, 1) + '\n' + LT + '/script' + GT + '\n' + LT + '/head' + GT;
  h = h.replace(LD, '').replace(HEAD_END, block);
  fs.writeFileSync(rel, h, 'utf8');
  console.log(rel + ': graph rebuilt (4 nodes)');
}
// 3. sync every schema headline to its h1
for (const rel of walk('.')) {
  let h = fs.readFileSync(rel, 'utf8');
  const h1 = txt(h, RE_H1);
  if (!h1) continue;
  const before = h;
  h = h.replace(/"headline"\s*:\s*"((?:[^"\\]|\\.)*)"/g, (m, cur) => cur === h1 ? m : '"headline":' + JSON.stringify(h1));
  if (h !== before) { fs.writeFileSync(rel, h, 'utf8'); console.log(rel + ': headline synced'); }
}

// 4. manifest and sitemap index as real files
fs.writeFileSync('manifest.webmanifest', JSON.stringify({ name: 'Pulse America News', short_name: 'Pulse America', start_url: '/', scope: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#111111', description: 'Independent US reporting on policy, money, water and the courts.' }, null, 1) + '\n', 'utf8');
console.log('manifest.webmanifest written');
const XML = LT + '?xml version="1.0" encoding="UTF-8"?' + GT + '\n' + LT + 'sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"' + GT + '\n  ' + LT + 'sitemap' + GT + LT + 'loc' + GT + BASE + '/sitemap.xml' + LT + '/loc' + GT + LT + '/sitemap' + GT + '\n' + LT + '/sitemapindex' + GT + '\n';
fs.writeFileSync('sitemap-index.xml', XML, 'utf8');
console.log('sitemap-index.xml written');

// 5. dead paths
const MAP = [
  ['/business/fha-mmi-fund-fy2026', '/usa/fha-mmi-fund-fy2026.html'],
  ['/people/marcus-oyelaran', '/authors/'],
  ['/css/article.css', '/styles.css'],
  ['/masthead', '/about/'],
  ['/ownership', '/about/'],
  ['/standards', '/editorial-standards/'],
  ['/feeds/usa.xml', '/rss.xml'],
  ['/sitemap-index.xml', '/sitemap.html'],
  ['/politics', '/current-affairs/'],
  ['/business', '/current-affairs/'],
  ['/tech', '/technology/'],
  ['/feeds', '/rss.xml'],
];
for (const n of ['fha-flood-certificate','zone-x-fha-loan','nfip-30-day-wait','basement-flood-cover-nfip','fema-map-revision-delay','fha-flood-insurance-cost-monthly','fha-flood-notice-timeline','flood-zone-seller-disclosure-state','fema-map-revision-backlog','nfip-premium-cap-2027','elevation-certificate-cost','fha-mmi-fund-fy2026']) {
  MAP.push(['/usa/' + n, '/usa/' + n + '.html']);
}

for (const rel of walk('.')) {
  let h = fs.readFileSync(rel, 'utf8');
  const before = h;
  for (const [from, to] of MAP) h = rep(h, from, to);
  h = h.replace(/(href|src)=(["'])([^"']*)\2/g, (m, a, q, v) => a + '=' + q + v.replace(/([^:])\/{2,}/g, '$1/') + q);
  if (h !== before) { fs.writeFileSync(rel, h, 'utf8'); console.log(rel + ': paths retargeted'); }
}

// 6. hero image that does not exist
{
  const HERO = '/images/fha-flood/hero--2000.avif';
  if (!fs.existsSync('images/fha-flood/hero--2000.avif')) {
    let pick = null;
    (function find(d) {
      if (pick) return;
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) find(p);
        else if (/\.(jpg|jpeg|png|webp|avif)$/i.test(e.name)) { pick = p.replace(/\\/g, '/'); return; }
      }
    })('images');
    if (pick) {
      for (const rel of walk('.')) {
        let h = fs.readFileSync(rel, 'utf8');
        if (!h.includes(HERO)) continue;
        fs.writeFileSync(rel, h.split(HERO).join('/' + pick), 'utf8');
        console.log(rel + ': hero -> /' + pick);
      }
    } else console.log('no images available for hero fallback');
  }
}
console.log('done');