import fs from 'node:fs';
const BASE = 'https://pulseamericanews.com';
const rel = 'usa/supreme-court-immunity-ruling.html';
const canon = BASE + '/' + rel;
let h = fs.readFileSync(rel, 'utf8');
const strip = (s) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const h1 = (h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [, ''])[1];
const head = strip(h1) || strip((h.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1]);
const desc = (h.match(/<meta\s+name=["']description["']\s+content=["']([^"]*)/i) || [, ''])[1];
const graph = [
  { '@type': 'NewsArticle', '@id': canon + '#article', headline: head, description: desc, datePublished: '2026-12-01T09:00:00-05:00', dateModified: '2026-12-06T09:00:00-05:00', url: canon, mainEntityOfPage: { '@id': canon }, author: { '@type': 'Person', name: 'Krishna Basnet', url: BASE + '/authors/krishna-basnet/' }, publisher: { '@id': BASE + '/#organization' } },
  { '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' },
  { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' } },
  { '@type': 'BreadcrumbList', '@id': canon + '#crumb', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' },
    { '@type': 'ListItem', position: 2, name: 'USA', item: BASE + '/usa/' },
    { '@type': 'ListItem', position: 3, name: head, item: canon }] },
];
const block = '<script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1) + '\n</script>';
let f = true;
h = h.replace(/<script\b[^>]*application\/ld\+json[^>]*>[\s\S]*?<\/script>/gi, () => (f ? (f = false, block) : ''));
if (f) h = h.replace(/<\/head>/i, block + '\n</head>');
if (!/aria-label="Related"/.test(h)) {
  const p = '<p class="related-inline"><strong>Related:</strong> <a href="/usa/murder-conviction-without-body.html">Conviction without a body</a> &middot; <a href="/usa/naresh-bhatt-guilty-verdict.html">The Bhatt verdict</a> &middot; <a href="/usa/">All US coverage</a></p>';
  h = /<\/main>/i.test(h) ? h.replace(/<\/main>/i, p + '\n</main>') : h.replace(/<\/body>/i, p + '\n</body>');
}
fs.writeFileSync(rel, h, 'utf8');
console.log('supreme-court graph rebuilt, related links added');