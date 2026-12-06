#!/usr/bin/env node
import fs from 'node:fs';

const JOBS = {
  'technology/index.html': [
    ['/technology/ai-bar-exam-stanford/', '/technology/'],
    ['/technology/financial-services-breach-200m/', '/technology/'],
    ['/technology/starship-crewed-lunar-orbit/', '/technology/'],
    ['/technology/vision-pro-2-sells-out/', '/technology/'],
  ],
  'sports/index.html': [
    ['/sports/lakers-celtics-game-six.html', '/sports/'],
    ['/sports/usmnt-world-cup-qualification.html', '/sports/'],
    ['/sports/sinner-french-open-title.html', '/sports/'],
  ],
  'world/americas/index.html': [
    ['/usa/water-refugees-drought-home-prices/', '/usa/water-refugees-drought-home-prices.html'],
    ['/usa/naresh-bhatt-green-card-immigration/', '/usa/naresh-bhatt-green-card-immigration.html'],
  ],
  'world/asia-pacific/index.html': [['/world/south-korea-japan-defense-pact/', '/world/asia-pacific/']],
  'world/europe/index.html': [['/world/nato-eastern-flank-division/', '/world/europe/']],
  'world/middle-east/index.html': [['/world/gaza-ceasefire-third-week/', '/world/middle-east/']],
  'current-affairs/index.html': [['/usa/senate-infrastructure-deal.html', '/usa/']],
  'news/water-wars-article.html': [
    ['../world/gaza-ceasefire-third-week/index.html', '/world/middle-east/'],
    ['../world/nato-eastern-flank-division/index.html', '/world/europe/'],
    ['../world/south-korea-japan-defense-pact/index.html', '/world/asia-pacific/'],
  ],
  'index.html': [
    ['/usa/senate-infrastructure-deal/', '/usa/'],
    ['/usa/supreme-court-immunity-ruling/', '/usa/'],
    ['/usa/unemployment-falls-3-2-percent/', '/usa/'],
    ['/world/nato-eastern-flank-division/', '/world/europe/'],
    ['/world/south-korea-japan-defense-pact/', '/world/asia-pacific/'],
    ['/world/gaza-ceasefire-third-week/', '/world/middle-east/'],
  ],
  'world/index.html': [
    ['/usa/senate-infrastructure-deal/', '/usa/'],
    ['/usa/supreme-court-immunity-ruling/', '/usa/'],
    ['/usa/unemployment-falls-3-2-percent/', '/usa/'],
  ],
};

for (const [f, pairs] of Object.entries(JOBS)) {
  if (!fs.existsSync(f)) continue;
  let h = fs.readFileSync(f, 'utf8');
  const before = h;
  let n = 0;
  for (const [from, to] of pairs) {
    const re = new RegExp('href="' + from.replace(/[/.]/g, '\\$&') + '"', 'g');
    h = h.replace(re, () => { n++; return 'href="' + to + '"'; });
  }
  if (h !== before) { fs.writeFileSync(f, h, 'utf8'); console.log(f + ': ' + n + ' links routed'); }
}