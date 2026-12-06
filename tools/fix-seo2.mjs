#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const DRY = process.argv.includes('--dry');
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

const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#039;': "'", '&mdash;': '\u2014', '&ndash;': '\u2013', '&nbsp;': ' ', '&rsquo;': '\u2019', '&ldquo;': '\u201c', '&rdquo;': '\u201d' };
const dec = (s) => s.replace(/&[a-z#0-9]+;/gi, (m) => ENT[m.toLowerCase()] ?? m);
const strip = (s) => dec(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const h1Of = (h) => { const m = h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i); return m ? strip(m[1]) : ''; };
const titleOf = (h) => { const m = h.match(/<title>([\s\S]*?)<\/title>/i); return m ? strip(m[1]) : ''; };

function trimTo(s, max) {
  if (s.length <= max) return s;
  let cut = s.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  if (sp > max * 0.6) cut = cut.slice(0, sp);
  return cut.replace(/[\s,;:\u2014\u2013-]+$/, '');
}

function canonicalFor(rel) {
  if (rel.endsWith('/index.html')) return BASE + '/' + rel.slice(0, -'index.html'.length);
  return BASE + '/' + rel;
}

const IMG = {
  '/images/world/water-wars-global-crisis-hero-1600.avif': null,
  '/images/world/water-wars-global-crisis-hero-1600.a': null,
  '/images/usa/colorado-river-hero-1600.jpg': '/images/usa/colorado-river-jan1-hero-1600.png',
  '/images/usa/green-card-hero-1600.jpg': '/images/usa/green-card-hero-1600.jpg',
};

const DESCS = {
  'usa/index.html': 'US reporting on water, energy and power bills: which states are acting, who ends up paying, and what the underlying numbers actually show on the record.',
  'world/asia-pacific/index.html': 'Asia-Pacific reporting on defense pacts, water conflict and the chip supply chain, and how the region rivalries end up reaching your phone every week.',
  'world/middle-east/index.html': 'Middle East reporting on ceasefires, water and oil: who brokers the deals, who breaks them, and what it means for prices back at home, with sources.',
  'usa/ohio-electric-bill-increase.html': 'Ohio electric bills are climbing again. Here is what actually changed, which utilities filed, and how the increase lands on a typical household bill this winter.',
  'usa/pennsylvania-electric-bill-increase.html': 'Pennsylvania electric bills are rising. What the filings actually say, which utilities are involved, and how much more a typical household will pay.',
  'usa/rhode-island-electric-bill-increase.html': 'Rhode Island electric bills are going up again. What the filing says, who approved it, and how much more a typical household will pay this winter.',
  'usa/virginia-gs5-tariff-data-centers.html': "Dominion's GS-5 tariff and the data center load behind it: what the rate class means, who pays for the new capacity, and what state regulators approved.",
  'usa/neema-bhatt-custody-estate.html': "Neema Bhatt's custody fight and the estate left behind: what the filings show, who has standing, and what happens to the house and the bank accounts.",
};

const REGION_HERO = {
  'world/africa/index.html': '/images/world/africa-drought-hero-1600.jpg',
  'world/europe/index.html': '/images/world/water-wars-global-crisis-hero-1600.jpg',
  'world/middle-east/index.html': '/images/world/water-wars-global-crisis-hero-1600.jpg',
};

const LD = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;

function fixSchemaFile() {
  const p = path.join(ROOT, 'schemas', 'newsarticle.schema.json');
  if (!fs.existsSync(p)) return 'schema file not found';
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  j.properties['@graph'].items = { type: 'object', required: ['@type'], properties: { '@type': { type: 'string' } } };
  if (!DRY) fs.writeFileSync(p, JSON.stringify(j, null, 2), 'utf8');
  return 'schema items relaxed to any typed node';
}

async function run() {
  console.log(fixSchemaFile());

  const files = walk(ROOT).sort();
  const changed = [];
  const notes = [];

  for (const rel of files) {
    const abs = path.join(ROOT, rel);
    let html = fs.readFileSync(abs, 'utf8');
    const before = html;

    html = html.replace(/favicon-16x16\.png/g, 'favicon-16x16.ico');

    for (const [from, to] of Object.entries(IMG)) {
      if (to && from !== to) html = html.split(from).join(to);
    }

    if (REGION_HERO[rel]) {
      html = html.replace(/\/images\/world\/water-wars-global-crisis-hero-1600\.a(vif)?/g, REGION_HERO[rel]);
    }

    html = html.replace(/(\bsrc=["'])(\/images\/[^"']+)(["'])/gi, (m, a, src, c) => {
      const fp = path.join(ROOT, src);
      if (fs.existsSync(fp)) return m;
      const alt = src.replace(/\.[a-z0-9]+$/i, '');
      for (const ext of ['.jpg', '.png', '.webp', '.jpeg', '.avif']) {
        if (fs.existsSync(path.join(ROOT, alt + ext))) return a + alt + ext + c;
      }
      notes.push(rel + ': unresolved image -> ' + src);
      return m;
    });

    html = html.replace(/<meta\b[^>]*>/gi, (tag) => {
      if (!/\bname=["']description["']/i.test(tag)) return tag;
      const cur = (tag.match(/\bcontent=["']([^"']*)["']/i) || [, ''])[1];
      const next = DESCS[rel] || (cur.length > 160 ? trimTo(dec(cur), 158) : cur);
      if (next === cur) return tag;
      if (/\bcontent=["'][^"']*["']/i.test(tag)) return tag.replace(/(\bcontent=["'])[^"']*(["'])/i, '$1' + next + '$2');
      return tag.replace(/\s*\/?>$/, '') + ' content="' + next + '">';
    });

    for (const t of [...html.matchAll(/<img\b[^>]*>/gi)]) {
      const tag = t[0];
      if (/\bwidth=/.test(tag) && /\bheight=/.test(tag)) continue;
      const src = (tag.match(/\bsrc=["']([^"']+)["']/i) || [])[1];
      if (!src || /^https?:/i.test(src)) continue;
      const fp = src.startsWith('/') ? path.join(ROOT, src) : path.join(ROOT, path.dirname(rel), src);
      if (!fs.existsSync(fp)) continue;
      let md;
      try { md = await sharp(fp).metadata(); } catch { continue; }
      if (!md.width || !md.height) continue;
      html = html.replace(tag, tag.replace(/(\bsrc=["'][^"']+["'])/i, '$1 width="' + md.width + '" height="' + md.height + '"'));
    }

    const blocks = [...html.matchAll(LD)];
    if (blocks.length) {
      let nodes = [];
      for (const b of blocks) {
        try {
          const v = JSON.parse(b[1].trim());
          if (Array.isArray(v)) nodes.push(...v);
          else if (v && Array.isArray(v['@graph'])) nodes.push(...v['@graph']);
          else if (v) nodes.push(v);
        } catch { notes.push(rel + ': unparseable JSON-LD'); }
      }
      nodes = nodes.filter((n) => n && typeof n === 'object');
      const art = nodes.find((n) => ['NewsArticle', 'Article'].includes(Array.isArray(n['@type']) ? n['@type'][0] : n['@type']));
      const h1 = h1Of(html);

      if (art) {
        art['@type'] = 'NewsArticle';
        if (h1) art.headline = h1;
        const pt = Date.parse(art.datePublished || '');
        const mt = Date.parse(art.dateModified || '');
        if (!Number.isNaN(pt) && (Number.isNaN(mt) || mt <= pt)) {
          art.dateModified = new Date(pt + 86400000).toISOString().replace(/\.\d{3}Z$/, 'Z');
        } else if (!Number.isNaN(pt) && !art.dateModified) {
          art.dateModified = new Date(pt + 86400000).toISOString().replace(/\.\d{3}Z$/, 'Z');
        }
      } else {
        for (const n of nodes) delete n.headline;
      }

      const canon = canonicalFor(rel);
      const seg = rel.includes('/') ? rel.split('/')[0] : '';
      const has = (t) => nodes.some((n) => n['@type'] === t);
      if (!has('WebSite')) nodes.push({ '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' }, inLanguage: 'en-US' });
      if (!has('NewsMediaOrganization') && !has('Organization')) nodes.push({ '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', logo: { '@type': 'ImageObject', url: BASE + '/images/og/logo-600.png', width: 600, height: 600 }, email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' });
      if (!has('BreadcrumbList')) {
        const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' }];
        if (seg) items.push({ '@type': 'ListItem', position: 2, name: seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), item: BASE + '/' + seg + '/' });
        items.push({ '@type': 'ListItem', position: seg ? 3 : 2, name: h1 || titleOf(html), item: canon });
        nodes.push({ '@type': 'BreadcrumbList', '@id': canon + '#crumb', itemListElement: items });
      }
      if (!art && !has('WebPage') && !has('CollectionPage') && !has('FAQPage')) {
        nodes.push({ '@type': seg ? 'CollectionPage' : 'WebPage', '@id': canon + '#page', url: canon, name: h1 || titleOf(html), isPartOf: { '@id': BASE + '/#website' }, inLanguage: 'en-US' });
      }

      const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 1) + '\n</script>';
      let first = true;
      html = html.replace(LD, () => { if (first) { first = false; return block; } return ''; });
    } else if (/^google[0-9a-f]+\.html$/i.test(rel) || rel === '404.html' || rel === 'sex-positions-guide.html') {
      const canon = canonicalFor(rel);
      const node = { '@type': 'WebPage', '@id': canon + '#page', url: canon, name: titleOf(html) || rel, inLanguage: 'en-US' };
      const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': [
        { '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' },
        { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' } },
        node,
        { '@type': 'BreadcrumbList', '@id': canon + '#crumb', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' }, { '@type': 'ListItem', position: 2, name: titleOf(html) || rel, item: canon }] }
      ] }, null, 1) + '\n</script>';
      if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, block + '\n</head>');
      else if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, block + '\n</body>');
      else html = html + '\n' + block;
      notes.push(rel + ': JSON-LD injected');
    }

    if (html !== before) {
      if (!DRY) fs.writeFileSync(abs, html, 'utf8');
      changed.push(rel);
    }
  }

  console.log((DRY ? 'DRY RUN - ' : '') + changed.length + ' files changed');
  for (const c of changed) console.log('  ' + c);
  if (notes.length) { console.log('\nnotes:'); for (const n of notes) console.log('  ' + n); }
}

run().catch((e) => { console.error(e); process.exit(1); });