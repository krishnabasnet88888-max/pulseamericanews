#!/usr/bin/env node
import fs from 'node:fs';
const BASE = 'https://pulseamericanews.com';
const LT = String.fromCharCode(60);
const GT = '>';
const HERO = '/images/usa/thanksgiving-gas-record-hero-1600.jpg';

const src = fs.readFileSync('usa/index.html', 'utf8');
let nav = (src.match(new RegExp(LT + 'nav class="pnav"[\\s\\S]*?' + LT + '/nav' + GT)) || [''])[0];
nav = nav.replace(' aria-current="page"', '').replace(LT + 'a href="/"' + GT + 'Home', LT + 'a href="/" aria-current="page"' + GT + 'Home');
const foot = (src.match(new RegExp(LT + 'footer[\\s\\S]*?' + LT + '/footer' + GT)) || [''])[0];
if (!nav || !foot) { console.error('could not lift nav/footer from usa/index.html'); process.exit(1); }

const TITLE = 'Pulse America News: US policy, money, water and the courts';
const DESC = 'Independent reporting from Washington on policy, money, water and the courts. Every story carries its documents, its dates and a correction route.';

const graph = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Pulse America News',
  url: BASE + '/', description: DESC, inLanguage: 'en-US', datePublished: '2026-12-08', dateModified: '2026-12-10',
  isPartOf: { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News' },
  publisher: { '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', email: 'corrections@pulseamericanews.com' } };

const card = ([href, title, dek]) => LT + 'a class="card" href="' + href + '"' + GT + LT + 'div class="body"' + GT + LT + 'h3' + GT + title + LT + '/h3' + GT + LT + 'p' + GT + dek + LT + '/p' + GT + LT + '/div' + GT + LT + '/a' + GT;
const TOP = [
  ['/usa/colorado-river-cuts-january-2027-households.html', 'The Colorado River cuts that reach a household budget in January', 'What the Tier 1 shortfall means for water bills and for the states that signed the compact.'],
  ['/usa/bhatt-trial-timeline.html', 'The Bhatt trial, reconstructed from the docket', 'Every filing and hearing in order, with the arithmetic the sentencing will turn on.'],
  ['/usa/khaya-cook-county-ar15-reach.html', 'Cook County and the AR-15 reach question', 'The county ordinance, the receiver design, and where the litigation stands.'],
  ['/usa/data-center-electric-bill-who-pays.html', 'Who pays when a data centre connects', 'The tariff mechanics behind the surcharge, state by state.']
];
const FLOOD = [
  ['/usa/fha-flood-disclosure-rule-hud.html', 'The HUD flood disclosure rule, clause by clause', 'What must be disclosed, to whom, and by when.'],
  ['/usa/fha-flood-insurance-cost-monthly.html', 'What flood cover costs per month', 'How Risk Rating 2.0 prices a policy, and why the figure moves.'],
  ['/usa/nfip-30-day-wait.html', 'The 30-day waiting period and its exceptions', 'Where the clock can be shortened, and where buyers get caught.'],
  ['/usa/nfip-premium-cap-2027.html', 'The premium cap expires in 2027', 'What the ceiling does and what a lapse means for renewals.']
];

const CSS = [
  ':root{--ink:#14171a;--mid:#4d555c;--line:#dfe3e6;--wash:#f5f8f9;--red:#c8102e;--serif:"Fraunces",Georgia,serif;--sans:"Source Sans 3",system-ui,sans-serif}',
  'body{margin:0;background:#fff;color:var(--ink);font:400 18px/1.6 var(--sans)}',
  '.wrap{max-width:64rem;margin:0 auto;padding:0 20px}',
  'h1{font:900 clamp(2rem,5.6vw,3rem)/1.05 var(--serif);letter-spacing:-.03em;margin:.35em 0 .2em}',
  '.sub{font-size:1.05rem;color:var(--mid);margin:0 0 .5em;max-width:40rem}',
  '.updated{font-size:12.5px;color:var(--mid);margin:0 0 1.6em;text-transform:uppercase;letter-spacing:.06em}',
  'h2{font:900 1.35rem/1.2 var(--serif);margin:2.2em 0 .7em;border-top:2px solid var(--ink);padding-top:.7em}',
  '.lead{display:grid;gap:18px;margin:0 0 1em}',
  '@media(min-width:720px){.lead{grid-template-columns:1.5fr 1fr;align-items:start}}',
  '.lead img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:7px;background:var(--wash)}',
  '.kick{font-size:11.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--red);font-weight:700}',
  '.lead h2{font:900 clamp(1.3rem,3vw,1.9rem)/1.15 var(--serif);margin:.25em 0 .4em;border:0;padding:0}',
  '.card h3{font:700 1rem/1.25 var(--serif);margin:0 0 .35em}',
  '.card p{margin:0;font-size:.92rem;color:var(--mid)}'
].join('\n');

const body = [
  LT + '!DOCTYPE html' + GT, LT + 'html lang="en-US"' + GT, LT + 'head' + GT,
  LT + 'meta charset="utf-8"' + GT,
  LT + 'meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"' + GT,
  LT + 'title' + GT + TITLE + LT + '/title' + GT,
  LT + 'meta name="description" content="' + DESC + '"' + GT,
  LT + 'link rel="canonical" href="' + BASE + '/"' + GT,
  LT + 'meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1"' + GT,
  LT + 'meta property="og:type" content="website"' + GT,
  LT + 'meta property="og:site_name" content="Pulse America News"' + GT,
  LT + 'meta property="og:locale" content="en_US"' + GT,
  LT + 'meta property="og:title" content="Pulse America News"' + GT,
  LT + 'meta property="og:description" content="' + DESC + '"' + GT,
  LT + 'meta property="og:url" content="' + BASE + '/"' + GT,
  LT + 'meta property="og:image" content="' + BASE + HERO + '"' + GT,
  LT + 'meta property="og:image:width" content="2016"' + GT,
  LT + 'meta property="og:image:height" content="1136"' + GT,
  LT + 'meta property="og:image:alt" content="An illuminated roadside fuel price sign at dusk."' + GT,
  LT + 'meta name="twitter:card" content="summary_large_image"' + GT,
  LT + 'meta name="twitter:title" content="Pulse America News"' + GT,
  LT + 'meta name="twitter:description" content="' + DESC + '"' + GT,
  LT + 'meta name="twitter:image" content="' + BASE + HERO + '"' + GT,
  LT + 'meta name="theme-color" content="#C8102E" media="(prefers-color-scheme:light)"' + GT,
  LT + 'meta name="theme-color" content="#0c0e10" media="(prefers-color-scheme:dark)"' + GT,
  LT + 'link rel="icon" href="/favicon.ico" sizes="any"' + GT,
  LT + 'link rel="icon" type="image/svg+xml" href="/favicon.svg"' + GT,
  LT + 'link rel="apple-touch-icon" href="/apple-touch-icon.png"' + GT,
  LT + 'link rel="alternate" type="application/rss+xml" title="Pulse America News RSS" href="/rss.xml"' + GT,
  LT + 'link rel="preconnect" href="https://fonts.googleapis.com"' + GT,
  LT + 'link rel="preconnect" href="https://fonts.gstatic.com" crossorigin' + GT,
  LT + 'link rel="stylesheet" href="/nav-footer.css"' + GT,
  LT + 'link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,900&family=Source+Sans+3:wght@400;600;700&display=swap"' + GT,
  LT + 'style' + GT + CSS + LT + '/style' + GT,
  LT + 'script type="application/ld+json"' + GT, JSON.stringify(graph, null, 1), LT + '/script' + GT,
  LT + '/head' + GT, LT + 'body' + GT,
  LT + 'a class="skip" href="#main"' + GT + 'Skip to content' + LT + '/a' + GT,
  nav,
  LT + 'main class="wrap" id="main"' + GT,
  LT + 'h1' + GT + 'Pulse America News' + LT + '/h1' + GT,
  LT + 'p class="sub"' + GT + 'Reporting on the fights that reach household bills and the courts, from Washington. Every claim sourced, every correction dated.' + LT + '/p' + GT,
  LT + 'p class="updated"' + GT + 'Edition of 10 December 2026' + LT + '/p' + GT,
  LT + 'div class="lead"' + GT,
  LT + 'img fetchpriority="high" loading="eager" src="' + HERO + '" width="2016" height="1136" alt="An illuminated roadside fuel price sign at dusk reading $3.64 for regular and $5.64 for diesel." decoding="async"' + GT,
  LT + 'div' + GT,
  LT + 'span class="kick"' + GT + 'Household bills' + LT + '/span' + GT,
  LT + 'h2' + GT + LT + 'a href="/usa/thanksgiving-gas-prices-2026.html"' + GT + 'Gas prices just set a Thanksgiving record, and are falling fastest in two years' + LT + '/a' + GT + LT + '/h2' + GT,
  LT + 'p' + GT + 'The most expensive Thanksgiving tank on record and the sharpest weekly fall in two years, in the same seven days. A state spread of $2.54 a gallon.' + LT + '/p' + GT,
  LT + '/div' + GT, LT + '/div' + GT,
  LT + 'h2' + GT + 'Top stories' + LT + '/h2' + GT,
  LT + 'div class="grid"' + GT + TOP.map(card).join('\n') + LT + '/div' + GT,
  LT + 'h2' + GT + 'Flood and insurance' + LT + '/h2' + GT,
  LT + 'div class="grid"' + GT + FLOOD.map(card).join('\n') + LT + '/div' + GT,
  LT + 'h2' + GT + 'The newsroom' + LT + '/h2' + GT,
  LT + 'p' + GT + 'Edited by ' + LT + 'a href="/authors/krishna-basnet/"' + GT + 'Krishna Basnet' + LT + '/a' + GT + ' and published by Pulse America News LLC in Washington. Our ' + LT + 'a href="/editorial-standards/"' + GT + 'standards' + LT + '/a' + GT + ', ' + LT + 'a href="/corrections/"' + GT + 'corrections policy' + LT + '/a' + GT + ' and ' + LT + 'a href="/about/"' + GT + 'ownership' + LT + '/a' + GT + ' are published in full.' + LT + '/p' + GT,
  LT + '/main' + GT,
  foot,
  LT + '/body' + GT, LT + '/html' + GT
].join('\n') + '\n';

fs.writeFileSync('index.html', body, 'utf8');
console.log('homepage rebuilt: ' + body.split('\n').length + ' lines; nav ' + nav.length + 'ch, footer ' + foot.length + 'ch');