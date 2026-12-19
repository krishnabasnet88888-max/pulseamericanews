import fs from 'node:fs';
const URLS = ['/health/understanding-consent-guide.html','/climate/','/culture/','/gaza-ceasefire-third-week/','/usa/fha-flood-certificate-vs-elevation-certificate.html','/editorial-standardsa.html','/tip-line/','/data/oil-burden-by-state.csv','/usa/senate-infrastructure-deal.html','/images/world/water-wars-global-crisis-hero.avif','/usa/electricity-price-by-state/','/usa/ohio-electric-bill-increase.html','/usa/maryland-electric-bill-increase.html','/authors/krishna-basnet.html','/search/','/south-korea-japan-defense-pact/index.html','/world/asia-pacific/index.html','/world/africa/index.html','/usa/naresh-bhatt-green-card-immigration.html','/pgp/','/feed.xml','/world/middle-east/','/sex-education/','/usa/water-refugees-drought-home-prices/','/usa/supreme-court-immunity-ruling/','/sports/','/current-affairs/index.html','/sex-education/lgbtq-youth-healthcare-access/','/sports/sinner-french-open-title/','/tag/flood-zone/'];
const exists = (u) => {
  const p = '.' + u;
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return 'FILE';
  if (fs.existsSync(p + 'index.html')) return 'DIR->index';
  if (fs.existsSync(p + '.html')) return 'DIR+'.concat('html exists');
  return 'MISSING';
};
const buckets = {};
for (const u of URLS) {
  const r = exists(u);
  console.log(r.padEnd(14) + u);
  buckets[r] = (buckets[r] || 0) + 1;
}
console.log('--- summary');
for (const k of Object.keys(buckets)) console.log(k + ': ' + buckets[k]);
// sections with no index
const dirs = fs.readdirSync('.').filter((d) => fs.statSync(d).isDirectory() && !d.startsWith('.') && !['public','tools','images','build','schemas','data','assets','node_modules','img','_ops','tag','seo','news','brief'].includes(d));
console.log('--- section dirs missing index.html');
for (const d of dirs) if (!fs.existsSync(d + '/index.html')) console.log('  ' + d + '/');