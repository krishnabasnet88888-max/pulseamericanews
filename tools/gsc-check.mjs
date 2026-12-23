const URLS = [
  '/search?q={search_term_string}', '/culture/', '/economy',
  '/usa/flood-zone-disclosure-by-state-table.html', '/uk/',
  '/health/understanding-consent-guide.html', '/climate/',
  '/gaza-ceasefire-third-week/', '/usa/fha-flood-certificate-vs-elevation-certificate.html',
  '/editorial-standardsa.html', '/tip-line/', '/data/oil-burden-by-state.csv',
  '/usa/senate-infrastructure-deal.html', '/images/world/water-wars-global-crisis-hero.avif',
  '/usa/electricity-price-by-state/', '/api/threshold-alert', '/usa/ohio-electric-bill-increase.html',
  '/usa/maryland-electric-bill-increase.html', '/authors/krishna-basnet.html',
  '/search/?q={search_term_string}', '/south-korea-japan-defense-pact/index.html',
  '/world/asia-pacific/index.html', '/world/africa/index.html',
  '/usa/naresh-bhatt-green-card-immigration.html', '/api/sentencing-alert', '/feed.xml',
  '/sex-education/', '/usa/water-refugees-drought-home-prices/',
  '/usa/supreme-court-immunity-ruling/', '/current-affairs/index.html',
  '/sex-education/lgbtq-youth-healthcare-access/', '/sports/sinner-french-open-title/',
];

for (const u of URLS) {
  try {
    const r = await fetch('https://pulseamericanews.com' + encodeURI(u), { redirect: 'manual' });
    console.log(String(r.status).padEnd(4), u, r.headers.get('location') ?? '');
  } catch (e) { console.log('ERR ', u, e.message); }
}
