import fs from 'node:fs';
const MAP = {
  '/images/usa/bhatt-trial-hero-1600.jpg': ['/images/usa/mamta-kafle-bhatt-1x1.jpg'],
  '/images/usa/bhatt-defence-table-hero-1600.jpg': ['/images/usa/mamta-kafle-bhatt-1x1.jpg'],
  '/images/usa/bhatt-townhouse-hero-1600.jpg': ['/images/usa/mamta-kafle-bhatt-1x1.jpg'],
  '/images/usa/bhatt-federal-steps-hero-1600.jpg': ['/images/usa/supreme-court-immunity-hero-1600.png'],
  '/images/usa/elevation-survey-hero-1600.jpg': ['/images/usa/colorado-river-jan1-hero-1200x1500.png', '/images/usa/water-refugees-hero-1600.png'],
  '/images/usa/nfip-floodwater-threshold-hero-1600.jpg': ['/images/usa/water-refugees-hero-1600.png'],
  '/images/usa/nfip-for-sale-sign-hero-1600.jpg': ['/images/usa/water-refugees-hero-1600.png'],
  '/images/usa/fema-map-sheets-hero-1600.jpg': ['/images/usa/data-center-substation-hero-1600.png', '/images/usa/water-refugees-hero-1600.png'],
  '/images/usa/flood-disclosure-streetsign-hero-1600.jpg': ['/images/usa/water-refugees-hero-1600.png'],
  '/images/usa/uk-terraced-street-hero-1600.jpg': ['/images/usa/water-refugees-hero-1600.png']
};
let h = fs.readFileSync('usa/index.html', 'utf8');
for (const [bad, cands] of Object.entries(MAP)) {
  if (!h.includes(bad)) continue;
  const pick = cands.find((c) => fs.existsSync('.' + c));
  if (!pick) { console.log('NO CANDIDATE ' + bad); continue; }
  h = h.split(bad).join(pick);
  console.log(bad.replace('/images/usa/', '') + ' -> ' + pick.replace('/images/usa/', ''));
}
fs.writeFileSync('usa/index.html', h, 'utf8');