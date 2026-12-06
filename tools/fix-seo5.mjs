#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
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

const LD = /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;

async function run() {
  for (const rel of walk(ROOT).sort()) {
    const abs = path.join(ROOT, rel);
    let html = fs.readFileSync(abs, 'utf8');
    const before = html;

    for (const t of [...html.matchAll(/<img\b[^>]*>/gi)]) {
      const tag = t[0];
      const src = (tag.match(/\bsrc=(?:"([^"]*)"|'([^']*)')/i) || [, ''])[1] ?? '';
      if (!src || /^https?:/i.test(src)) continue;
      const fp = src.startsWith('/') ? path.join(ROOT, src) : path.join(ROOT, path.dirname(rel), src);
      if (!fs.existsSync(fp)) continue;
      let md;
      try { md = await sharp(fp).metadata(); } catch { continue; }
      if (!md.width || !md.height) continue;
      const hasW = /\bwidth=/.test(tag);
      const hasH = /\bheight=/.test(tag);
      if (hasW && hasH) continue;
      let next = tag;
      if (!hasW) next = next.replace(/(\bsrc=["'][^"']+["'])/i, '$1 width="' + md.width + '"');
      if (!hasH) next = next.replace(/(\bsrc=["'][^"']+["'])/i, '$1 height="' + md.height + '"');
      html = html.replace(tag, next);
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
        } catch {}
      }
      nodes = nodes.filter((n) => n && typeof n === 'object');
      const h1 = h1Of(html) || titleOf(html);
      for (const n of nodes) {
        const t = Array.isArray(n['@type']) ? n['@type'][0] : n['@type'];
        if ((t === 'NewsArticle' || t === 'Article') && !n.headline) n.headline = h1;
      }
      const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 1) + '\n</script>';
      let f = true;
      html = html.replace(LD, () => { if (f) { f = false; return block; } return ''; });
    }

    if (html !== before) fs.writeFileSync(abs, html, 'utf8');
  }
  console.log('headlines backfilled, partial image dimensions completed');
}
run().catch((e) => { console.error(e); process.exit(1); });