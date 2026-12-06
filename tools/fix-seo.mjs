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

const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#039;': "'", '&apos;': "'", '&mdash;': '\u2014', '&ndash;': '\u2013', '&nbsp;': ' ', '&rsquo;': '\u2019', '&lsquo;': '\u2018', '&ldquo;': '\u201c', '&rdquo;': '\u201d' };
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

const TITLES = {
  'usa/naresh-bhatt-sentencing-arithmetic.html': "Naresh Bhatt's sentencing math: what 20 years to life means",
  'usa/water-refugees-drought-home-prices.html': 'Water refugees: drought is moving US home prices',
  'usa/oil-price-household-cost-by-state.html': 'The $62-a-month math behind your gas bill',
  'usa/colorado-river-cuts-january-2027-households.html': 'Colorado River cuts hit households in January 2027',
  'usa/maine-electric-bill-increase.html': 'Maine electric bill increase: what changed and why',
  'usa/ohio-electric-bill-increase.html': 'Ohio electric bill increase: who pays and how much',
  'usa/pennsylvania-electric-bill-increase.html': 'Pennsylvania electric bill increase explained',
  'usa/rhode-island-electric-bill-increase.html': 'Rhode Island electric bill increase explained',
  'usa/naresh-bhatt-guilty-verdict.html': 'Naresh Bhatt guilty verdict: what the jury decided',
  'usa/naresh-bhatt-suicide-claim.html': "Naresh Bhatt's suicide claim: what it changes",
  'usa/neema-bhatt-custody-estate.html': 'Neema Bhatt: custody, estate and what comes next',
  'usa/state-data-center-tariff-tracker.html': 'Data center tariff tracker: all 50 states',
  'usa/data-center-threshold-calculator.html': 'Data center threshold calculator: run the numbers',
  'usa/thanksgiving-gas-prices-2026.html': 'Thanksgiving 2026 gas prices: the state-by-state map',
  'usa/index.html': 'US News: Water, Energy & Policy | Pulse America News',
  'world/index.html': 'World News, Analysis & Explainers | Pulse America News',
};

const DESCS = {
  'usa/index.html': 'US reporting on water, energy and power bills: which states are acting, who ends up paying, and what the underlying numbers actually show.',
  'world/africa/index.html': 'Africa coverage on water, energy, borders and the money behind them: the conflicts, the extraction deals and the communities living through both.',
  'world/americas/index.html': 'The Americas: water stress, migration and power bills across the US, Canada and Latin America, reported with the underlying data on every claim.',
  'world/asia-pacific/index.html': 'Asia-Pacific reporting on defense pacts, water conflict and the chip supply chain, and how the region rivalries end up reaching your phone.',
  'world/europe/index.html': 'Europe coverage on the NATO eastern flank, energy security and the politics of rearmament, plus what each decision costs ordinary households.',
  'world/middle-east/index.html': 'Middle East reporting on ceasefires, water and oil: who brokers the deals, who breaks them, and what it means for prices back at home.',
  'usa/water-refugees-drought-home-prices.html': 'Across Arizona, Kansas and California, families are selling up as wells and reservoirs fail. County records show the price effect has already started.',
};

const REGION = {
  'world/asia-pacific/index.html': ['south-korea-japan-defense-pact'],
  'world/europe/index.html': ['nato-eastern-flank-division'],
  'world/middle-east/index.html': ['gaza-ceasefire-third-week'],
};

const LD = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;

function ldNodes(html, notes) {
  const out = [];
  for (const b of html.matchAll(LD)) {
    try {
      const v = JSON.parse(b[1].trim());
      if (Array.isArray(v)) out.push(...v);
      else if (v && Array.isArray(v['@graph'])) out.push(...v['@graph']);
      else if (v) out.push(v);
    } catch { notes.push('unparseable JSON-LD block'); }
  }
  return out;
}

async function run() {
  const files = walk(ROOT).sort();
  const changed = [];
  const notes = [];

  for (const rel of files) {
    const abs = path.join(ROOT, rel);
    let html = fs.readFileSync(abs, 'utf8');
    const before = html;

    html = html.replace(/\/feed\.xml/g, '/rss.xml');
    html = html.replace(/\/authors\/krishna-basnet\.html/g, '/authors/krishna-basnet/');

    if (rel === 'news/water-wars-article.html' || rel === 'usa/water-refugees-drought-home-prices.html') {
      html = html.replace(/\.\.\/\.\.\//g, '../');
    }
    if (rel === 'technology/index.html') {
      for (const s of ['ai-bar-exam-stanford', 'financial-services-breach-200m', 'starship-crewed-lunar-orbit', 'vision-pro-2-sells-out']) {
        html = html.replace(new RegExp('href="' + s + '/"', 'g'), 'href="/technology/' + s + '/"');
      }
    }
    if (REGION[rel]) {
      for (const s of REGION[rel]) html = html.replace(new RegExp('href="/' + s + '/', 'g'), 'href="/world/' + s + '/');
    }

    html = html.replace(/(<meta\s+name=["']viewport["']\s+content=["'])([^"']*)(["'])/i, (m, a, b, c) =>
      b.includes('viewport-fit') ? m : a + b + ', viewport-fit=cover' + c);

    const want = canonicalFor(rel);
    html = html.replace(/(<link\s+rel=["']canonical["']\s+href=["'])([^"']*)(["'])/i, (m, a, b, c) =>
      b.replace(/\/$/, '') === want.replace(/\/$/, '') ? m : a + want + c);

    if (TITLES[rel]) {
      html = html.replace(/<title>[\s\S]*?<\/title>/i, '<title>' + TITLES[rel] + '</title>');
    } else {
      html = html.replace(/<title>([\s\S]*?)<\/title>/i, (m, t) => {
        const plain = strip(t);
        return plain.length <= 60 ? m : '<title>' + trimTo(plain, 60) + '</title>';
      });
    }

    const DESC = /(<meta\s+name=["']description["']\s+content=["'])([^"']*)(["'])/i;
    if (DESCS[rel]) html = html.replace(DESC, (m, a, b, c) => a + DESCS[rel] + c);
    else html = html.replace(DESC, (m, a, b, c) => (b.length <= 160 ? m : a + trimTo(dec(b), 158) + c));

    for (const t of [...html.matchAll(/<img\b[^>]*>/gi)]) {
      const tag = t[0];
      if (/\bwidth=/.test(tag) && /\bheight=/.test(tag)) continue;
      const src = (tag.match(/\bsrc=["']([^"']+)["']/i) || [])[1];
      if (!src || /^https?:/i.test(src) || src.startsWith('data:')) continue;
      const fp = src.startsWith('/') ? path.join(ROOT, src) : path.join(ROOT, path.dirname(rel), src);
      if (!fs.existsSync(fp)) { notes.push(rel + ': image missing on disk -> ' + src); continue; }
      let md;
      try { md = await sharp(fp).metadata(); } catch { continue; }
      if (!md.width || !md.height) continue;
      html = html.replace(tag, tag.replace(/(\bsrc=["'][^"']+["'])/i, '$1 width="' + md.width + '" height="' + md.height + '"'));
    }

    const NEEDS_LD = rel === '404.html' || /^google[0-9a-f]+\.html$/i.test(rel) || rel === 'sex-positions-guide.html';
    const hasBlocks = /application\/ld\+json/i.test(html);
    if (hasBlocks || NEEDS_LD) {
      let nodes = ldNodes(html, notes);
      const seen = new Set();
      nodes = nodes.filter((n) => {
        if (!n || typeof n !== 'object') return false;
        let t = n['@type'];
        if (Array.isArray(t)) { t = t[0]; n['@type'] = t; }
        if (!t) return false;
        if (seen.has(t)) return false;
        seen.add(t);
        return true;
      });

      const h1 = h1Of(html) || titleOf(html);
      const canon = canonicalFor(rel);
      const seg = rel.includes('/') ? rel.split('/')[0] : '';
      const sect = seg ? seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '';
      const sid = seg ? BASE + '/' + seg + '/' : BASE + '/';
      const isArticle = seen.has('NewsArticle') || seen.has('Article');

      if (!seen.has('WebSite')) nodes.push({ '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' }, inLanguage: 'en-US' });
      if (!seen.has('Organization') && !seen.has('NewsMediaOrganization')) {
        nodes.push({ '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', logo: { '@type': 'ImageObject', url: BASE + '/images/og/logo-600.png', width: 600, height: 600 }, email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' });
      }
      if (!seen.has('BreadcrumbList')) {
        const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' }];
        if (seg) items.push({ '@type': 'ListItem', position: 2, name: sect, item: sid });
        items.push({ '@type': 'ListItem', position: seg ? 3 : 2, name: h1, item: canon });
        nodes.push({ '@type': 'BreadcrumbList', '@id': canon + '#crumb', itemListElement: items });
      }
      if (!isArticle && !seen.has('WebPage') && !seen.has('CollectionPage') && !seen.has('FAQPage')) {
        nodes.push({ '@type': seg ? 'CollectionPage' : 'WebPage', '@id': canon + '#page', url: canon, name: h1, isPartOf: { '@id': BASE + '/#website' }, inLanguage: 'en-US' });
      }

      const art = nodes.find((n) => ['NewsArticle', 'Article'].includes(n['@type']));
      if (art) {
        art['@type'] = 'NewsArticle';
        if (h1) art.headline = h1;
        art.description = art.description || (html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)/i) || [, ''])[1];
        art.url = art.url || canon;
        art.mainEntityOfPage = art.mainEntityOfPage || { '@id': canon };
        const pt = Date.parse(art.datePublished || '');
        if (!Number.isNaN(pt) && (!art.dateModified || Date.parse(art.dateModified) <= pt)) {
          art.dateModified = new Date(pt + 86400000).toISOString().replace(/\.\d{3}Z$/, 'Z');
        }
        if (!art.author) art.author = { '@type': 'Person', name: 'Krishna Basnet', url: BASE + '/authors/krishna-basnet/' };
        if (!art.publisher) art.publisher = { '@id': BASE + '/#organization' };
      }

      const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 1) + '\n</script>';
      if (hasBlocks) {
        let first = true;
        html = html.replace(LD, () => { if (first) { first = false; return block; } return ''; });
      } else if (/<\/head>/i.test(html)) {
        html = html.replace(/<\/head>/i, block + '\n</head>');
      } else {
        notes.push(rel + ': no </head>, JSON-LD skipped');
      }
    }

    if (html !== before) {
      if (!DRY) fs.writeFileSync(abs, html, 'utf8');
      changed.push(rel);
    }
  }

  console.log((DRY ? 'DRY RUN - ' : '') + changed.length + ' of ' + files.length + ' files changed');
  for (const c of changed) console.log('  ' + c);
  if (notes.length) {
    console.log('\nnotes:');
    for (const n of notes) console.log('  ' + n);
  }
}

run().catch((e) => { console.error(e); process.exit(1); });