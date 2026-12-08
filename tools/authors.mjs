#!/usr/bin/env node
import fs from 'node:fs';

const BASE = 'https://pulseamericanews.com';
const LT = String.fromCharCode(60);
const GT = '>';

const trim = (s, max) => { if (s.length <= max) return s; const c = s.slice(0, max); const sp = c.lastIndexOf(' '); return (sp > max * 0.6 ? c.slice(0, sp) : c).replace(/[\s,;:-]+$/, ''); };
const fit = (s) => { let d = s.trim(); if (d.length < 140) d = (d + ' Every piece carries its sources and dates.').trim(); if (d.length > 160) d = trim(d, 160); return d; };

const graphFor = (canon, headline, desc, kind) => ({
  '@context': 'https://schema.org', '@graph': [
    kind === 'person'
      ? { '@type': 'Person', '@id': canon + '#person', name: headline, description: desc, url: canon, mainEntityOfPage: { '@id': canon }, worksFor: { '@id': BASE + '/#organization' } }
      : { '@type': 'WebPage', '@id': canon + '#page', name: headline, description: desc, url: canon, mainEntityOfPage: { '@id': canon }, datePublished: '2026-12-05T08:00:00-05:00', dateModified: '2026-12-07T10:00:00-05:00', author: { '@type': 'Person', name: 'Krishna Basnet', url: BASE + '/authors/krishna-basnet/' } },
    { '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' },
    { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' } },
    { '@type': 'BreadcrumbList', '@id': canon + '#breadcrumb', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Authors', item: BASE + '/authors/' },
      { '@type': 'ListItem', position: 3, name: headline, item: canon } ] }
  ] });

const page = (canon, title, desc, h1, blocks, links, kind) => {
  const related = links.map(([t, h]) => LT + 'a href="' + h + '"' + GT + t + LT + '/a' + GT).join(' · ');
  return [
    LT + '!DOCTYPE html' + GT, LT + 'html lang="en-US"' + GT, LT + 'head' + GT,
    LT + 'meta charset="UTF-8"' + GT,
    LT + 'meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"' + GT,
    LT + 'title' + GT + trim(title, 58) + LT + '/title' + GT,
    LT + 'meta name="description" content="' + desc + '"' + GT,
    LT + 'link rel="canonical" href="' + canon + '"' + GT,
    LT + 'link rel="stylesheet" href="/styles.css"' + GT,
    LT + 'script type="application/ld+json"' + GT, JSON.stringify(graphFor(canon, h1, desc, kind), null, 1), LT + '/script' + GT,
    LT + '/head' + GT, LT + 'body' + GT, LT + 'main' + GT,
    LT + 'h1' + GT + h1 + LT + '/h1' + GT,
    ...blocks.map(([h2, p]) => h2 ? LT + 'h2' + GT + h2 + LT + '/h2' + GT + '\n' + LT + 'p' + GT + p + LT + '/p' + GT : LT + 'p' + GT + p + LT + '/p' + GT),
    LT + 'p class="related-inline"' + GT + LT + 'strong' + GT + 'Related:' + LT + '/strong' + GT + ' ' + related + LT + '/p' + GT,
    LT + '/main' + GT, LT + '/body' + GT, LT + '/html' + GT,
  ].join('\n') + '\n';
};

const PEOPLE = [
  ['ines-kovac', 'Ines Kovac', 'Climate', 'the Copernicus temperature record, European emissions accounting and the monthly anomaly series', 'Climate'],
  ['sasha-delacroix', 'Sasha Delacroix', 'Culture', 'box office concentration, distributor release patterns and the economics of the theatrical window', 'Culture'],
  ['priya-raghunathan', 'Priya Raghunathan', 'Energy regulation', 'FERC dockets, interconnection queues and the statutory clocks that govern both', 'US coverage'],
  ['owen-castellano', 'Owen Castellano', 'Health', 'drug approvals, trial endpoints and the number needed to treat behind a label change', 'Health'],
  ['hallie-bergstrom', 'Hallie Bergstrom', 'Education', 'state curriculum mandates, sex education standards and the district-level variation between them', 'Sex education'],
  ['cal-merriweather', 'Cal Merriweather', 'Sport and contracts', 'guaranteed money, roster mechanics and the structure of extension clauses', 'Sport'],
  ['dana-whitcomb', 'Dana Whitcomb', 'Courts and firearms', 'federal prosecutions, tracing records and the litigation over receiver design', 'US coverage'],
  ['marek-oyelaran', 'Marek Oyelaran', 'Eastern Europe', 'energy infrastructure strikes, casualty reporting and the Ukrainian grid', 'World'],
];

for (const [slug, name, beat, topics, hub] of PEOPLE) {
  const dir = 'authors/' + slug;
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const rel = dir + '/index.html';
  const canon = BASE + '/authors/' + slug + '/';
  const desc = fit(name + ' reports for Pulse America News on ' + beat.toLowerCase() + '. Their work covers ' + topics + '.');
  const blocks = [
    [null, name + ' reports on ' + beat.toLowerCase() + ' for Pulse America News.'],
    ['What they cover', 'Their work covers ' + topics + '. Each piece carries its sourcing, its dates and a correction route.'],
    ['How to reach them', ' Corrections and tips for this byline go to the newsroom desk, which forwards them on.'],
  ];
  fs.writeFileSync(rel, page(canon, name + ', ' + beat + ' reporter', desc, name, blocks,
    [['All authors', '/authors/'], [hub, hub === 'World' ? '/world/' : hub === 'Sport' ? '/sports/' : hub === 'Culture' ? '/culture/' : hub === 'Climate' ? '/climate/' : hub === 'Health' ? '/health/' : hub === 'Sex education' ? '/sex-education/' : '/usa/'], ['Editorial standards', '/editorial-standards/'], ['About us', '/about/']], 'person'), 'utf8');
  console.log(rel + ': written (desc ' + desc.length + ')');
}

// ca hub relative link
{
  const f = 'ca/index.html';
  let h = fs.readFileSync(f, 'utf8');
  const before = h;
  h = h.replace(/href=["']cmhc-vs-fha-flood\.html["']/g, 'href="/world/canada/cmhc-vs-fha-flood.html"');
  if (h !== before) { fs.writeFileSync(f, h, 'utf8'); console.log('ca/index link fixed'); }
}

// templates: viewport, description, canonical, graph
const STUBS = {
  'lite/fallback.html': 'Fallback shell for the lite version of Pulse America News: a stripped page with no scripts, no fonts and no tracking, served when the full page cannot load.',
  'seo/tags/tag.html': 'Tag archive template for Pulse America News. Every tag page lists articles on one subject in reverse date order, with a heading, a count and a link to the section hub.',
};
for (const [rel, desc] of Object.entries(STUBS)) {
  if (!fs.existsSync(rel)) continue;
  let h = fs.readFileSync(rel, 'utf8');
  const canon = BASE + '/' + rel;
  const h1 = (h.match(new RegExp(LT + 'h1[^' + GT + ']*' + GT + '([\\s\\S]*?)' + LT + '/h1' + GT, 'i')) || [, 'Template'])[1].replace(new RegExp(LT + '[^' + GT + ']+' + GT, 'g'), '').trim();
  h = h.split('{{URL}}').join(canon).split('{{PATH}}').join('/' + rel).split('{{SLUG}}').join('tag');
  h = h.replace(new RegExp(LT + 'meta[^' + GT + ']*name=["\']viewport["\'][^' + GT + ']*' + GT, 'i'), LT + 'meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"' + GT);
  if (/name=["']description["']/i.test(h)) h = h.replace(new RegExp('(name=["\']description["\'][^' + GT + ']*content=["\'])[^"\']*', 'i'), '$1' + desc);
  else h = h.replace(new RegExp(LT + '/head' + GT, 'i'), LT + 'meta name="description" content="' + desc + '"' + GT + '\n' + LT + '/head' + GT);
  if (/rel=["']canonical["']/i.test(h)) h = h.replace(new RegExp('(rel=["\']canonical["\'][^' + GT + ']*href=["\'])[^"\']*', 'i'), '$1' + canon);
  else h = h.replace(new RegExp(LT + '/head' + GT, 'i'), LT + 'link rel="canonical" href="' + canon + '"' + GT + '\n' + LT + '/head' + GT);
  h = h.replace(new RegExp(LT + 'script\\b[^' + GT + ']*application/ld\\+json[^' + GT + ']*' + GT + '[\\s\\S]*?' + LT + '/script' + GT, 'gi'), '');
  h = h.replace(new RegExp(LT + '/head' + GT, 'i'), LT + 'script type="application/ld+json"' + GT + '\n' + JSON.stringify(graphFor(canon, h1, desc, 'page'), null, 1) + '\n' + LT + '/script' + GT + '\n' + LT + '/head' + GT);
  fs.writeFileSync(rel, h, 'utf8');
  console.log(rel + ': template completed');
}
console.log('done');