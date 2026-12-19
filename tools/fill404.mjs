import fs from 'node:fs';
import path from 'node:path';
const BASE = 'https://pulseamericanews.com';
const LT = String.fromCharCode(60);
const GT = '>';
const src = fs.readFileSync('usa/index.html', 'utf8');
const navRaw = (src.match(new RegExp(LT + 'nav class="pnav"[\\s\\S]*?' + LT + '/nav' + GT)) || [''])[0];
const foot = (src.match(new RegExp(LT + 'footer[\\s\\S]*?' + LT + '/footer' + GT)) || [''])[0];

const card = ([href, title, dek, kick]) => LT + 'a class="card" href="' + href + '"' + GT + LT + 'div class="body"' + GT + (kick ? LT + 'span class="kick"' + GT + kick + LT + '/span' + GT : '') + LT + 'h3' + GT + title + LT + '/h3' + GT + LT + 'p' + GT + dek + LT + '/p' + GT + LT + '/div' + GT + LT + '/a' + GT;

const CSS = ':root{--ink:#14171a;--mid:#4d555c;--line:#dfe3e6;--wash:#f5f8f9;--red:#c8102e;--serif:"Fraunces",Georgia,serif;--sans:"Source Sans 3",system-ui,sans-serif}\nbody{margin:0;background:#fff;color:var(--ink);font:400 18px/1.6 var(--sans)}\n.wrap{max-width:64rem;margin:0 auto;padding:0 20px}\nh1{font:900 clamp(2rem,5.6vw,3rem)/1.05 var(--serif);letter-spacing:-.03em;margin:.35em 0 .2em}\n.sub{font-size:1.05rem;color:var(--mid);margin:0 0 .5em;max-width:40rem}\n.updated{font-size:12.5px;color:var(--mid);margin:0 0 1.6em;text-transform:uppercase;letter-spacing:.06em}\n.kick{font-size:11.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--red);font-weight:700}\n.card h3{font:700 1rem/1.25 var(--serif);margin:0 0 .35em}\n.card p{margin:0;font-size:.92rem;color:var(--mid)}\n.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}\n.card{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:7px;text-decoration:none;color:inherit;overflow:hidden}\n.card .body{padding:13px 15px 16px}';

const SECTIONS = [
  ['climate', 'Climate', 'Temperature records, emissions accounting and the anomaly series behind both.', [['/climate/november-2c-copernicus-first-month.html', 'November crossed 2C and the year still will not', '2.05C on preliminary ERA5, and 4 to 1 against an annual record.', 'Records']]],
  ['culture', 'Culture', 'Box office concentration, release strategy and the economics of the theatrical window.', [['/culture/box-office-concentration-post-holiday.html', 'One film took 30% of a halved weekend', 'A 49.1% market fall, a 29.9% single-title share, and no bench behind it.', 'Film']]],
  ['economy', 'Economy', 'Payrolls, participation and the household arithmetic underneath the headline number.', [['/economy/november-payrolls-participation-drop.html', 'Payrolls fell and participation fell faster', 'What the November print does to the wage floor, sector by sector.', 'Labour']]],
  ['uk', 'United Kingdom', 'Flood cover, insurance and the British scheme the American programme gets compared to.', [['/uk/cmhc-vs-fha-flood.html', 'CMHC insurance against FHA flood cover, side by side', 'Two schemes, two mechanisms, and the household on the wrong end of each.', 'Insurance']]]
];

for (const [slug, name, sub, items] of SECTIONS) {
  const dir = slug;
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const canon = BASE + '/' + slug + '/';
  const desc = (name + ' from Pulse America News: ' + sub + ' Every piece carries its sources and dates.').slice(0, 160);
  let nav = navRaw.replace(' aria-current="page"', '').replace('href="/' + slug + '"', 'href="/' + slug + '" aria-current="page"');
  const graph = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: name + ' | Pulse America News', url: canon, description: desc, isPartOf: { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News' } };
  const page = [
    LT + '!DOCTYPE html' + GT, LT + 'html lang="en-US"' + GT, LT + 'head' + GT,
    LT + 'meta charset="UTF-8"' + GT,
    LT + 'meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"' + GT,
    LT + 'title' + GT + name + ' | Pulse America News' + LT + '/title' + GT,
    LT + 'meta name="description" content="' + desc + '"' + GT,
    LT + 'link rel="canonical" href="' + canon + '"' + GT,
    LT + 'meta name="robots" content="index,follow,max-image-preview:large"' + GT,
    LT + 'link rel="stylesheet" href="/nav-footer.css"' + GT,
    LT + 'link rel="stylesheet" href="/styles.css"' + GT,
    LT + 'style' + GT + CSS + LT + '/style' + GT,
    LT + 'script type="application/ld+json"' + GT, JSON.stringify(graph, null, 1), LT + '/script' + GT,
    LT + '/head' + GT, LT + 'body' + GT,
    LT + 'a class="skip" href="#main"' + GT + 'Skip to content' + LT + '/a' + GT,
    nav,
    LT + 'main class="wrap" id="main"' + GT,
    LT + 'h1' + GT + name + LT + '/h1' + GT,
    LT + 'p class="sub"' + GT + sub + LT + '/p' + GT,
    LT + 'div class="grid"' + GT, items.map(card).join('\n'), LT + '/div' + GT,
    LT + 'p class="updated"' + GT + 'Updated 16 December 2026' + LT + '/p' + GT,
    LT + '/main' + GT, foot, LT + '/body' + GT, LT + '/html' + GT
  ].join('\n') + '\n';
  fs.writeFileSync(dir + '/index.html', page, 'utf8');
  console.log('section built: ' + dir + '/index.html');
}

// copies for the URL forms Google crawled
const COPY = [
  ['world/gaza-ceasefire-third-week/index.html', 'gaza-ceasefire-third-week/index.html', BASE + '/world/gaza-ceasefire-third-week/'],
  ['editorial-standards/index.html', 'editorial-standardsa.html', BASE + '/editorial-standards/'],
  ['authors/krishna-basnet/index.html', 'authors/krishna-basnet.html', BASE + '/authors/krishna-basnet/'],
  ['usa/water-refugees-drought-home-prices.html', 'usa/water-refugees-drought-home-prices/index.html', BASE + '/usa/water-refugees-drought-home-prices.html'],
  ['usa/supreme-court-immunity-ruling.html', 'usa/supreme-court-immunity-ruling/index.html', BASE + '/usa/supreme-court-immunity-ruling.html']
];
for (const [from, to, canon] of COPY) {
  if (!fs.existsSync(from)) { console.log('MISS source ' + from); continue; }
  let h = fs.readFileSync(from, 'utf8');
  h = h.replace(new RegExp('(rel="canonical" href=")[^"]*'), '$1' + canon);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, h, 'utf8');
  console.log('copy made: ' + to + ' -> ' + canon);
}

// water-wars hero extension
for (const f of ['world/water-wars-global-crisis/index.html']) {
  let h = fs.readFileSync(f, 'utf8');
  if (h.includes('water-wars-global-crisis-hero.avif') && fs.existsSync('images/world/water-wars-global-crisis-hero.png')) {
    h = h.split('water-wars-global-crisis-hero.avif').join('water-wars-global-crisis-hero.png');
    fs.writeFileSync(f, h, 'utf8');
    console.log('hero extension fixed in ' + f);
  }
}

// noindex on a tag page
{
  const f = 'tag/flood-zone/index.html';
  let h = fs.readFileSync(f, 'utf8');
  const before = h;
  h = h.replace(new RegExp(LT + 'meta name="robots" content="noindex[^"]*"' + GT, 'i'), LT + 'meta name="robots" content="index,follow,max-image-preview:large"' + GT);
  if (h !== before) { fs.writeFileSync(f, h, 'utf8'); console.log('noindex removed: ' + f); } else console.log('no robots noindex found in ' + f);
}
console.log('done');