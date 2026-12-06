#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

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

function trimTo(s, max) {
  if (s.length <= max) return s;
  let cut = s.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  if (sp > max * 0.6) cut = cut.slice(0, sp);
  return cut.replace(/[\s,;:\u2014\u2013-]+$/, '');
}

function canonicalFor(rel) {
  if (rel === 'index.html') return BASE + '/';
  if (rel.endsWith('/index.html')) return BASE + '/' + rel.slice(0, -'index.html'.length);
  return BASE + '/' + rel;
}

const DESCS = {
  'usa/ohio-electric-bill-increase.html': 'Ohio electric bills are climbing again. Here is what actually changed, which utilities filed, and how the increase lands on a typical household bill this winter.',
  'usa/neema-bhatt-custody-estate.html': "Neema Bhatt's custody fight and the estate left behind: what the filings show, who has standing, and what happens to the house and the bank accounts.",
  'usa/virginia-gs5-tariff-data-centers.html': "Dominion's GS-5 tariff and the data center load behind it: what the rate class means, who pays for the new capacity, and what state regulators approved.",
  'health/index.html': 'Health coverage that follows the evidence: what new studies actually show, where access breaks down, and what it costs patients and clinics across the US.',
  'sex-education/index.html': 'Sex education without the fluff: contraception, consent, anatomy and the gaps in what US schools actually teach, explained plainly, with sources.',
  'sports/index.html': 'Sport reporting on the games, the money and the injuries behind them, from US leagues to world football, with the numbers that explain the result.',
  'technology/index.html': 'Technology coverage on AI, chips and consumer hardware: what shipped, what broke, who is actually paying for the buildout, and what it means for you.',
};

const LD = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;

function findSibling(dir, src) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return null;
  const base = path.basename(src).replace(/\.[a-z0-9]+$/i, '');
  const key = base.split('-').slice(0, 3).join('-');
  const hits = fs.readdirSync(abs).filter((f) => f.startsWith(key));
  if (hits.length === 1) return path.posix.join(dir, hits[0]);
  return null;
}

async function run() {
  const files = walk(ROOT).sort();
  const changed = [];
  const notes = [];

  for (const rel of files) {
    const abs = path.join(ROOT, rel);
    let html = fs.readFileSync(abs, 'utf8');
    const before = html;

    html = html.replace(/(<link\s+rel=["']canonical["']\s+href=["'])([^"']*)(["'])/i, (m, a, b, c) => {
      const want = canonicalFor(rel);
      return b.replace(/\/$/, '') === want.replace(/\/$/, '') ? m : a + want + c;
    });

    html = html.replace(/(\bsrc=["'])(\/images\/[^"']+)(["'])/gi, (m, a, src, c) => {
      if (fs.existsSync(path.join(ROOT, src))) return m;
      const alt = findSibling(path.posix.dirname(src), src);
      if (alt) { notes.push(rel + ': ' + src + ' -> ' + alt); return a + alt + c; }
      notes.push(rel + ': unresolved -> ' + src);
      return m;
    });

    let seenDesc = false;
    html = html.replace(/<meta\b[^>]*>/gi, (tag) => {
      if (!/\bname=["']description["']/i.test(tag)) return tag;
      const cur = (tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i) || [, ''])[1] ?? '';
      const next = DESCS[rel] ?? (cur.length > 160 ? trimTo(dec(cur), 158) : cur);
      if (seenDesc) return '';
      seenDesc = true;
      return '<meta name="description" content="' + next.replace(/"/g, '&quot;') + '">';
    });

    html = html.replace(/<img\b([^>]*)>/gi, (m, attrs) => {
      let a = attrs;
      const src = (a.match(/\bsrc=(?:"([^"]*)"|'([^']*)')/i) || [, ''])[1] ?? '';
      if (!/\balt=/.test(a)) a += ' alt=""';
      if (!/\bloading=/.test(a)) a += ' loading="lazy"';
      if (!/\bdecoding=/.test(a)) a += ' decoding="async"';
      if (!/\bwidth=/.test(a)) {
        if (!src) { a += ' width="1600" height="900"'; }
        else if (/^https?:/i.test(src)) {
          const px = src.match(/\/(\d{2,4})px-/);
          const w = px ? Number(px[1]) : 800;
          a += ' width="' + w + '" height="' + Math.round(w * 0.75) + '"';
        }
      }
      return '<img' + a + '>';
    });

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

      const isHub = /(^|\/)index\.html$/.test(rel) || rel === '404.html';
      let art = nodes.find((n) => ['NewsArticle', 'Article'].includes(Array.isArray(n['@type']) ? n['@type'][0] : n['@type']));
      if (!art && !isHub) {
        art = { '@type': 'NewsArticle' };
        nodes.push(art);
        notes.push(rel + ': NewsArticle node added');
      }
      if (art) {
        art['@type'] = 'NewsArticle';
        if (!art.datePublished || Number.isNaN(Date.parse(art.datePublished))) {
          art.datePublished = fs.statSync(abs).mtime.toISOString().replace(/\.\d{3}Z$/, 'Z');
        }
        const pt = Date.parse(art.datePublished);
        const mt = Date.parse(art.dateModified || '');
        if (Number.isNaN(mt) || mt <= pt) {
          art.dateModified = new Date(pt + 3600000).toISOString().replace(/\.\d{3}Z$/, 'Z');
        }
      }

      const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 1) + '\n</script>';
      let first = true;
      html = html.replace(LD, () => { if (first) { first = false; return block; } return ''; });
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