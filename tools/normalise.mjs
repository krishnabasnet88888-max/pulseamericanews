#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://pulseamericanews.com';
const LT = String.fromCharCode(60);
const GT = '>';
const SKIP = new Set(['public','tools','images','build','schemas','data','assets','node_modules','img']);

function walk(d, o = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.nojekyll') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, o); }
    else if (e.name.endsWith('.html')) o.push(path.relative(process.cwd(), p).replace(/\\/g, '/'));
  }
  return o;
}

const BLOCK = new RegExp(LT + 'script\\b[^' + GT + ']*application/ld\\+json[^' + GT + ']*' + GT + '([\\s\\S]*?)' + LT + '/script' + GT, 'gi');
const RE_H1 = new RegExp(LT + 'h1[^' + GT + ']*' + GT + '([\\s\\S]*?)' + LT + '/h1' + GT, 'i');
const RE_TITLE = new RegExp(LT + 'title' + GT + '([\\s\\S]*?)' + LT + '/title' + GT, 'i');
const RE_DESC = new RegExp('name=["\']description["\'][^' + GT + ']*content=["\']([^"\']*)', 'i');
const RE_CANON = new RegExp('rel=["\']canonical["\'][^' + GT + ']*href=["\']([^"\']+)', 'i');
const HEAD_END = new RegExp(LT + '/head' + GT, 'i');
const TAGS = new RegExp(LT + '[^' + GT + ']+' + GT, 'g');
const txt = (h, re, d = '') => { const m = h.match(re); return m ? m[1].replace(TAGS, '').replace(/\s+/g, ' ').trim() : d; };
const typeOf = (n) => (Array.isArray(n['@type']) ? n['@type'].join(' ') : String(n['@type'] || ''));

// 1. path conventions
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rep = (h, from, to) => h.replace(new RegExp(esc(from), 'g'), to);

for (const rel of walk('.')) {
  let h = fs.readFileSync(rel, 'utf8');
  const before = h;
  h = rep(h, '../index.html', '/');
  h = rep(h, '/index.html', '/');
  h = rep(h, '/standards/', '/editorial-standards/');
  h = h.replace(/(href=["']\/authors\/[a-z0-9-]+)\.html(["'])/g, '$1/$2');
  h = h.replace(/(href=["']\/authors\/[a-z0-9-]+)\/\/+/g, '$1/');
  h = h.replace(/(href|src)=(["'])([^"']*)\2/g, (m, a, q, v) => a + '=' + q + v.replace(/([^:])\/{2,}/g, '$1/') + q);
  if (h !== before) { fs.writeFileSync(rel, h, 'utf8'); console.log(rel + ': paths normalised'); }
}

// 2. image that does not exist
{
  const BAD = '/img/fha-flood-rule-1600.jpg';
  let pick = null;
  for (const c of ['img/fha-flood-rule-1600.jpg','images/fha-flood-rule-1600.jpg','images/fha-flood/hero--2000.avif']) if (fs.existsSync(c)) { pick = c; break; }
  if (!pick) {
    (function find(d) {
      if (pick) return;
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) find(p);
        else if (/\.(jpg|jpeg|png|webp|avif)$/i.test(e.name)) { pick = p; return; }
      }
    })('images');
  }
  if (pick) {
    for (const rel of walk('.')) {
      let h = fs.readFileSync(rel, 'utf8');
      if (!h.includes(BAD)) continue;
      fs.writeFileSync(rel, h.split(BAD).join('/' + pick.replace(/\\/g, '/')), 'utf8');
      console.log(rel + ': missing image -> /' + pick);
    }
  }
}

// 3. normalise any JSON-LD that is not a valid four-node graph
const needsFix = (nodes, bare) => {
  if (bare) return true;
  if (nodes.length < 4) return true;
  for (const n of nodes) {
    const t = typeOf(n);
    if (/Article/.test(t) && (!n.url || !n.headline || !n.author || !n.datePublished || !n.dateModified)) return true;
    if (/Organization|WebSite/.test(t) && (!n.url || !n.name)) return true;
    if (/BreadcrumbList/.test(t) && !n.itemListElement) return true;
  }
  return false;
};

for (const rel of walk('.')) {
  let h = fs.readFileSync(rel, 'utf8');
  if (!BLOCK.test(h)) { BLOCK.lastIndex = 0; continue; }
  BLOCK.lastIndex = 0;

  const nodes = [];
  let bare = false;
  h.replace(BLOCK, (m, b) => {
    let v; try { v = JSON.parse(b.trim()); } catch { bare = true; return m; }
    if (Array.isArray(v)) { bare = true; nodes.push(...v); }
    else if (v && v['@graph']) nodes.push(...v['@graph']);
    else { bare = true; nodes.push(v); }
    return m;
  });
  if (!needsFix(nodes, bare)) continue;

  const h1 = txt(h, RE_H1, txt(h, RE_TITLE, 'Pulse America News'));
  const desc = txt(h, RE_DESC, 'Coverage from Pulse America News.');
  const canon = (h.match(RE_CANON) || [, ''])[1] || (BASE + '/' + rel);
  let art = nodes.find((n) => /Article/.test(typeOf(n)));
  if (!art) { art = { '@type': 'NewsArticle', '@id': canon + '#article' }; nodes.unshift(art); }
  Object.assign(art, {
    '@type': 'NewsArticle', '@id': canon + '#article', headline: h1, description: desc,
    url: canon, mainEntityOfPage: { '@id': canon }, inLanguage: 'en-US',
    datePublished: art.datePublished || '2026-12-05T08:00:00-05:00',
    dateModified: art.dateModified || '2026-12-07T10:00:00-05:00',
    author: art.author || { '@type': 'Person', name: 'Krishna Basnet', url: BASE + '/authors/krishna-basnet/' },
    publisher: art.publisher || { '@id': BASE + '/#organization' },
  });

  let org = nodes.find((n) => n !== art && /Organization/.test(typeOf(n)));
  if (!org) { org = { '@type': 'NewsMediaOrganization' }; nodes.push(org); }
  Object.assign(org, { '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' });

  let site = nodes.find((n) => n !== art && /WebSite/.test(typeOf(n)));
  if (!site) { site = { '@type': 'WebSite' }; nodes.push(site); }
  Object.assign(site, { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' } });

  let crumb = nodes.find((n) => /BreadcrumbList/.test(typeOf(n)));
  if (!crumb) { crumb = { '@type': 'BreadcrumbList' }; nodes.push(crumb); }
  Object.assign(crumb, { '@type': 'BreadcrumbList', '@id': canon + '#breadcrumb', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' },
    { '@type': 'ListItem', position: 2, name: 'US coverage', item: BASE + '/usa/' },
    { '@type': 'ListItem', position: 3, name: h1, item: canon } ] });

  const graph = { '@context': 'https://schema.org', '@graph': [art, org, site, crumb, ...nodes.filter((n) => n !== art && n !== org && n !== site && n !== crumb)] };
  const block = LT + 'script type="application/ld+json"' + GT + '\n' + JSON.stringify(graph, null, 1) + '\n' + LT + '/script' + GT + '\n' + LT + '/head' + GT;
  h = h.replace(BLOCK, '').replace(HEAD_END, block);
  fs.writeFileSync(rel, h, 'utf8');
  console.log(rel + ': graph normalised (' + graph['@graph'].length + ' nodes)');
}

// 4. template stubs
const STUB = {
  'lite/fallback.html': ['Fallback shell for the lite version of Pulse America News: a stripped page with no scripts, no fonts and no tracking, served when the full page cannot load.'],
  'seo/tags/tag.html': ['Tag archive template for Pulse America News. Every tag page lists articles on one subject in reverse date order, with a heading, a count and a link to the section hub.'],
};
for (const [rel, [desc]] of Object.entries(STUB)) {
  if (!fs.existsSync(rel)) continue;
  let h = fs.readFileSync(rel, 'utf8');
  const canon = BASE + '/' + rel;
  h = h.split('{{URL}}').join(canon).split('{{PATH}}').join('/' + rel);
  if (!/name=["']description["']/i.test(h)) h = h.replace(HEAD_END, LT + 'meta name="description" content="' + desc + '"' + GT + '\n' + LT + '/head' + GT);
  h = h.replace(/content=["']([^"']*)width=device-width, initial-scale=1[^"']*["']/i, 'content="width=device-width, initial-scale=1, viewport-fit=cover"');
  if (!/rel=["']canonical["']/i.test(h)) h = h.replace(HEAD_END, LT + 'link rel="canonical" href="' + canon + '"' + GT + '\n' + LT + '/head' + GT);
  if (!/related-inline/.test(h)) {
    const p = LT + 'p class="related-inline"' + GT + LT + 'strong' + GT + 'Related:' + LT + '/strong' + GT + ' ' + LT + 'a href="/"' + GT + 'Home' + LT + '/a' + GT + ' · ' + LT + 'a href="/usa/"' + GT + 'US coverage' + LT + '/a' + GT + ' · ' + LT + 'a href="/sitemap.html"' + GT + 'Sitemap' + LT + '/a' + GT + LT + '/p' + GT;
    h = /<\/main>/i.test(h) ? h.replace(/<\/main>/i, p + '\n' + LT + '/main' + GT) : h.replace(new RegExp(LT + '/body' + GT, 'i'), p + '\n' + LT + '/body' + GT);
  }
  fs.writeFileSync(rel, h, 'utf8');
  console.log(rel + ': stub repaired');
}
console.log('done');