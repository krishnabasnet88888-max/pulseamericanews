#!/usr/bin/env node
import fs from 'node:fs';

const rel = 'usa/colorado-river-cuts-january-2027-households.html';
let html = fs.readFileSync(rel, 'utf8');

const nav = html.match(/<nav aria-label="Related"[\s\S]*?<\/nav>/i);
if (nav) html = html.replace(nav[0], '');

if (!/class="related-inline"/.test(html)) {
  const p = '<p class="related-inline"><strong>Related:</strong> '
    + '<a href="/usa/water-refugees-drought-home-prices.html">The Water Refugees: drought is moving US home prices</a> &middot; '
    + '<a href="/news/water-wars-article.html">Water Wars: the coming global crisis</a> &middot; '
    + '<a href="/usa/electricity-price-by-state.html">Electricity prices by state</a></p>';
  if (/<\/main>/i.test(html)) html = html.replace(/<\/main>/i, p + '\n</main>');
  else html = html.replace(/<\/body>/i, p + '\n</body>');
}

fs.writeFileSync(rel, html, 'utf8');
console.log('inline related links written');