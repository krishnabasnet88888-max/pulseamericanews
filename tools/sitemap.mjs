import { stat, writeFile } from 'node:fs/promises';
import { walkHtml, isHub } from './paths.mjs';

const BASE = 'https://pulseamericanews.com/';
const files = (await walkHtml()).filter(f => f !== '404.html');
const rows = [];

for (const f of files) {
  const { mtime } = await stat(f);
  const url = f === 'index.html' ? BASE : BASE + f.replace(/index\.html$/, '');
  rows.push(`<url><loc>${url}</loc><lastmod>${mtime.toISOString().slice(0, 10)}</lastmod><priority>${isHub(f) ? '0.8' : '0.6'}</priority></url>`);
}

await writeFile('sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`);
console.log(`sitemap.xml: ${rows.length} urls`);