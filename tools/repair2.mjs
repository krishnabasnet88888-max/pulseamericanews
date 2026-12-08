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

const canonFor = (rel) => rel === 'index.html' ? BASE + '/'
  : rel.endsWith('/index.html') ? BASE + '/' + rel.slice(0, -'index.html'.length)
  : BASE + '/' + rel;

function trimRaw(s, max) {
  if (s.length <= max) return s;
  let c = s.slice(0, max);
  const sp = c.lastIndexOf(' ');
  if (sp > max * 0.55) c = c.slice(0, sp);
  return c.replace(/[\s,;:\u2014\u2013|-]+$/, '');
}

// pages that lost their head entirely
const SKEL = {
  'usa/data-center-threshold-calculator.html': ['Data Center Threshold Calculator: Federal vs State', 'Enter a project size and a state. See whether the dead federal bill or an active state tariff would have covered it. Every threshold sourced.', 'Data center threshold calculator'],
  'lite/usa/fha-flood-disclosure-rule-hud.html': ['FHA Flood Disclosure Rule: HUD Notice (Lite)', 'The HUD flood disclosure rule in short: what must be disclosed, when, and to whom. A lite version of the full explainer with the timeline and the sources.', 'FHA flood disclosure rule'],
  'sitemap.html': ['Sitemap: every page on Pulse America News', 'A complete index of Pulse America News, grouped by section, so you can find any article, hub or policy page in one place.', 'Sitemap'],
};

for (const [rel, [title, desc, h1]] of Object.entries(SKEL)) {
  if (!fs.existsSync(rel)) continue;
  let h = fs.readFileSync(rel, 'utf8');
  if (!/<html/i.test(h)) h = '<!DOCTYPE html>\n<html lang="en-US">\n<head></head>\n<body>\n' + h + '\n</body>\n</html>\n';
  if (!/<head[^>]*>/i.test(h)) h = h.replace(/<html[^>]*>/i, (m) => m + '\n<head></head>');
  const canon = canonFor(rel);
  const inject = []
    .concat(/<meta[^>]+charset/i.test(h) ? [] : ['<meta charset="UTF-8">'])
    .concat(/name=["']viewport["']/i.test(h) ? [] : ['<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'])
    .concat(/<title>/i.test(h) ? [] : ['<title>' + title + '</title>'])
    .concat(/name=["']description["']/i.test(h) ? [] : ['<meta name="description" content="' + desc + '">'])
    .concat(/rel=["']canonical["']/i.test(h) ? [] : ['<link rel="canonical" href="' + canon + '">'])
    .join('\n');
  if (inject) h = h.replace(/<\/head>/i, inject + '\n</head>');
  if (!/<h1\b/i.test(h)) {
    const tag = '<h1>' + h1 + '</h1>';
    h = /<main[^>]*>/i.test(h) ? h.replace(/<main[^>]*>/i, (m) => m + '\n' + tag) : h.replace(/<body[^>]*>/i, (m) => m + '\n' + tag);
  }
  if (!/application\/ld\+json/i.test(h)) {
    const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': [
      { '@type': 'NewsArticle', '@id': canon + '#article', headline: h1, description: desc, datePublished: '2026-11-15T09:00:00-05:00', dateModified: '2026-12-06T12:00:00-05:00', url: canon, mainEntityOfPage: { '@id': canon }, author: { '@type': 'Person', name: 'Krishna Basnet', url: BASE + '/authors/krishna-basnet/' }, publisher: { '@id': BASE + '/#organization' } },
      { '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' },
      { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' }, { '@type': 'ListItem', position: 2, name: h1, item: canon }] },
    ] }, null, 1) + '\n</script>';
    h = h.replace(/<\/head>/i, block + '\n</head>');
  }
  if (!/class="related-inline"/.test(h) && !/sitemap\.html$/.test(rel)) {
    const p = '<p class="related-inline"><strong>Related:</strong> <a href="/usa/">US coverage</a> &middot; <a href="/usa/electricity-price-by-state.html">Electricity prices by state</a> &middot; <a href="/about/">About Pulse America News</a></p>';
    h = /<\/main>/i.test(h) ? h.replace(/<\/main>/i, p + '\n</main>') : h.replace(/<\/body>/i, p + '\n</body>');
  }
  fs.writeFileSync(rel, h, 'utf8');
  console.log(rel + ': head skeleton rebuilt');
}

// flat JSON-LD arrays -> @graph
for (const rel of walk('.')) {
  let h = fs.readFileSync(rel, 'utf8');
  const before = h;
  h = h.replace(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi, (m, body) => {
    let v;
    try { v = JSON.parse(body.trim()); } catch { return m; }
    if (!Array.isArray(v)) return m;
    return '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': v }, null, 1) + '\n</script>';
  });
  if (h !== before) { fs.writeFileSync(rel, h, 'utf8'); console.log(rel + ': array wrapped in @graph'); }
}

// titles and descriptions
for (const rel of walk('.')) {
  let h = fs.readFileSync(rel, 'utf8');
  const before = h;
  h = h.replace(/<title>([\s\S]*?)<\/title>/i, (m, t) => t.length <= 60 ? m : '<title>' + trimRaw(t, 58) + '</title>');
  h = h.replace(/<meta\b[^>]*>/gi, (tag) => {
    if (!/\bname=["']description["']/i.test(tag)) return tag;
    const c = (tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i) || [, ''])[1] ?? '';
    if (c.length > 160) return '<meta name="description" content="' + trimRaw(c, 156).replace(/"/g, '&quot;') + '">';
    if (c.length < 140) {
      const pad = c.length < 122 ? ' Read the full detail and the sources below.' : ' Sources below.';
      const out = c + pad;
      return out.length <= 160 ? '<meta name="description" content="' + out.replace(/"/g, '&quot;') + '">' : tag;
    }
    return tag;
  });
  if (h !== before) fs.writeFileSync(rel, h, 'utf8');
}

// dead path targets
const RETARGET = {
  '/people/marcus-oyelaran': '/authors/',
  '/subscribe': '/tips/',
  '/css/article.css': '/styles.css',
};
for (const rel of walk('.')) {
  let h = fs.readFileSync(rel, 'utf8');
  const before = h;
  for (const [from, to] of Object.entries(RETARGET)) {
    h = h.replace(new RegExp('href="' + from.replace(/[/.]/g, '\\$&') + '"', 'g'), 'href="' + to + '"');
  }
  if (h !== before) fs.writeFileSync(rel, h, 'utf8');
}
console.log('done');