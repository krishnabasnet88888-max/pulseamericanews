#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import { allPages, readSafe, dateOf, modifiedOf, images, report, strip, rel } from './lib/util.mjs';
import { SITE, LIMITS } from './config.mjs';

const strict = process.argv.includes('--strict');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const problems = [];
const pages = await allPages();

if (!pages.length) { console.error('No HTML in dist/. Run `npm run build` first.'); process.exit(1); }

const urlOf = (file) => new URL(`/${rel(file).replace(/index\.html$/, '').replace(/\.html$/, '')}`, SITE.origin).toString();

const entries = [];
for (const file of pages) {
  const html = await readSafe(file);
  const pub = dateOf(html);
  if (!pub || Number.isNaN(Date.parse(pub))) {
    problems.push({ level: 'fatal', file: rel(file), msg: 'no valid date — excluded from sitemap' });
    continue;
  }
  const hero = images(html)[0];
  entries.push({
    loc: urlOf(file),
    lastmod: new Date(modifiedOf(html) || pub).toISOString(),
    title: strip((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || ''),
    image: hero?.src ? new URL(hero.src, SITE.origin).toString() : null,
    imageAlt: hero?.alt || '',
    pub: new Date(pub).getTime(),
  });
}

entries.sort((a, b) => b.pub - a.pub);

const main = entries.map((e) => {
  const img = e.image
    ? `\n    <image:image>\n      <image:loc>${esc(e.image)}</image:loc>\n      <image:title>${esc(e.title)}</image:title>\n      <image:caption>${esc(e.imageAlt)}</image:caption>\n    </image:image>`
    : '';
  return `  <url>\n    <loc>${esc(e.loc)}</loc>\n    <lastmod>${e.lastmod}</lastmod>${img}\n  </url>`;
}).join('\n');

await writeFile('public/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${main}\n</urlset>\n`);

const cutoff = Date.now() - LIMITS.newsWindowHours * 3600e3;
const news = entries.filter((e) => e.pub > cutoff).slice(0, LIMITS.newsMaxUrls);

const newsBody = news.map((e) => `  <url>\n    <loc>${esc(e.loc)}</loc>\n    <news:news>\n      <news:publication><news:name>${esc(SITE.name)}</news:name><news:language>en</news:language></news:publication>\n      <news:publication_date>${new Date(e.pub).toISOString()}</news:publication_date>\n      <news:title>${esc(e.title)}</news:title>\n    </news:news>\n  </url>`).join('\n');

await writeFile('public/sitemap-news.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${newsBody}\n</urlset>\n`);

await writeFile('public/sitemap-index.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE.origin}/sitemap.xml</loc></sitemap>\n  <sitemap><loc>${SITE.origin}/sitemap-news.xml</loc></sitemap>\n</sitemapindex>\n`);

console.log(`sitemap.xml: ${entries.length} urls`);
console.log(`sitemap-news.xml: ${news.length} urls in 48h window`);
if (!news.length) problems.push({ level: 'warn', file: 'sitemap-news.xml', msg: 'empty — nothing published in 48h' });
report('sitemap', problems, strict);