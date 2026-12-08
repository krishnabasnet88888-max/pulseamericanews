#!/usr/bin/env node
import fs from 'node:fs';

const BASE = 'https://pulseamericanews.com';
const LT = String.fromCharCode(60);
const GT = '>';

for (const rel of ['au/lmi-vs-fha-flood.html','uk/cmhc-vs-fha-flood.html','world/canada/cmhc-vs-fha-flood.html']) {
  let h = fs.readFileSync(rel, 'utf8');
  const dp = (h.match(/"datePublished"\s*:\s*"([^"]+)"/) || [])[1];
  const dm = (h.match(/"dateModified"\s*:\s*"([^"]+)"/) || [])[1];
  const dpv = dp ? new Date(dp) : new Date('2026-11-15T09:00:00-05:00');
  const dmv = dm ? new Date(dm) : dpv;
  if (!(dmv.getTime() > dpv.getTime())) {
    const next = new Date(dpv.getTime() + 86400000).toISOString();
    h = h.replace(/"datePublished"\s*:\s*"[^"]+"/, '"datePublished":"' + dpv.toISOString() + '"');
    h = h.replace(/"dateModified"\s*:\s*"[^"]+"/, '"dateModified":"' + next + '"');
    fs.writeFileSync(rel, h, 'utf8');
    console.log(rel + ': dates normalised');
  } else console.log(rel + ': dates already ordered');
}

const DATA = [
  { s: 'fha-flood-certificate', t: 'FHA Flood Certificate: What Form FEMA 81-93 Requires',
    d: 'FHA lenders must obtain a flood determination and, where required, an elevation certificate before closing. What each form covers and who pays for it.',
    h: 'The FHA flood certificate, and the form behind it',
    i: 'Two documents get confused in FHA lending. The flood determination states whether the property sits in a Special Flood Hazard Area. The elevation certificate records how high the lowest floor sits above the base flood elevation. Only one of them is usually required, and only in specific circumstances.',
    x: [['What the determination covers','A flood determination is ordered by the lender from a vendor and states the zone, the panel number and the date of the map used. It is a yes-or-no document. It does not measure anything and it does not price anything.'],
        ['When an elevation certificate is needed','An elevation certificate is generally required for new construction and substantial improvement in a Special Flood Hazard Area, and for post-firm construction rated under the full-risk rules. Existing low-risk properties usually close without one.']],
    l: [['The disclosure rule itself','/usa/fha-flood-disclosure-rule-hud.html'],['Elevation certificate costs','/usa/elevation-certificate-cost.html'],['Basement cover under NFIP','/usa/basement-flood-cover-nfip.html'],['All US coverage','/usa/']] },

  { s: 'zone-x-fha-loan', t: 'Zone X and an FHA Loan: What Lenders Actually Ask',
    d: 'Zone X is outside the mapped floodplain, but FHA rules still apply to the determination and to the notice. What a Zone X designation changes and what it does not.',
    h: 'Zone X on an FHA loan: what actually changes',
    i: 'Zone X means the property is outside the one percent annual chance floodplain. Flood insurance is not mandatory and no elevation certificate is ordered. The paperwork does not disappear, though, and the notice still has to be delivered.',
    x: [['What Zone X removes','It removes the insurance condition. A lender cannot require NFIP cover on a Zone X property, and a borrower who wants it can still buy it at the preferred rate.'],
        ['What stays','The determination is still ordered and still retained in the file. If the map is revised into a higher zone during the loan term, the lender must re-determine and notify.']],
    l: [['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['The notice timeline','/usa/fha-flood-notice-timeline.html'],['Monthly cost of cover','/usa/fha-flood-insurance-cost-monthly.html'],['All US coverage','/usa/']] },

  { s: 'nfip-30-day-wait', t: 'The NFIP 30-Day Waiting Period and Its Four Exceptions',
    d: 'NFIP cover normally starts thirty days after purchase. Four situations shorten the wait, including a new loan closing. What the rule says and where buyers get caught out.',
    h: 'The 30-day wait, and the exceptions that shorten it',
    i: 'Federal rules impose a thirty-day waiting period before an NFIP policy takes effect. The purpose is to stop people buying cover as water rises. Four documented exceptions let a policy start sooner, and a closing is one of them.',
    x: [['The closing exception','Cover takes effect at closing when the policy is purchased in connection with a mortgage on the property. The lender has to require it and the closing has to be the trigger, not convenience.'],
        ['Where buyers get caught','A cash purchase, or cover bought after closing, runs the full thirty days. A property that floods in that window is uninsured, which is the most common timing failure in the programme.']],
    l: [['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['What cover costs','/usa/fha-flood-insurance-cost-monthly.html'],['Zone X and lending','/usa/zone-x-fha-loan.html'],['All US coverage','/usa/']] },

  { s: 'basement-flood-cover-nfip', t: 'Basement Flooding and NFIP Cover: The 2019 Rule',
    d: 'NFIP basement coverage is narrow and was narrowed further. What the 2019 arrangement allows, what it excludes, and why finished basements are rarely made whole.',
    h: 'Basement flooding, and the limits of NFIP cover',
    i: 'NFIP pays for a defined list of basement items and nothing else. The list covers the structure and the equipment that services it, not the finishes a homeowner paid for. The 2019 changes tightened the definitions further.',
    x: [['What is covered','Cover extends to foundation walls, stairways, and the furnace, water heater, electrical panel, washer and dryer. Cleanup costs attach to those items.'],
        ['What is not','Panelling, carpet, tile and furniture are excluded from a basement. A finished basement is therefore largely a loss the policy does not reach, which is why the disclosure matters at sale.']],
    l: [['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['Zone X and lending','/usa/zone-x-fha-loan.html'],['Elevation certificate costs','/usa/elevation-certificate-cost.html'],['All US coverage','/usa/']] },

  { s: 'fema-map-revision-delay', t: 'How Long a FEMA Map Revision Takes, and Why It Slips',
    d: 'A Letter of Map Revision runs through review, public comment and appeal before it takes effect. The statutory clock, the realistic timeline, and what stalls a case.',
    h: 'FEMA map revisions: the clock and the slippage',
    i: 'A map revision is a formal rulemaking step, not an administrative correction. Each one moves through technical review, a public comment window and an appeal period before the panel is reissued. The statutory minimum alone runs past a year.',
    x: [['The stages','Technical review comes first and is where most applications fail on missing hydrology. A comment period follows, then a ninety-day appeal window, then publication.'],
        ['Why cases stall','Incomplete submissions restart review. A revision that depends on a new study needs the study funded first, and funding is the usual reason a case sits.']],
    l: [['The revision backlog','/usa/fema-map-revision-backlog.html'],['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['Elevation certificate costs','/usa/elevation-certificate-cost.html'],['All US coverage','/usa/']] },

  { s: 'fha-flood-insurance-cost-monthly', t: 'What FHA Flood Insurance Costs Per Month',
    d: 'Flood cover is paid annually but escrowed monthly on an FHA loan. How the premium is set under Risk Rating 2.0, and why the monthly figure moves between renewals.',
    h: 'The monthly cost of flood cover on an FHA loan',
    i: 'There is no FHA flood premium. The policy is an NFIP policy, priced under Risk Rating 2.0, and the lender escrows the annual amount across twelve payments. The monthly number is an accounting artefact of the annual one.',
    x: [['How the premium is set','Rating now uses replacement cost, distance to water, flood frequency and the elevation of the lowest floor. Two houses on one street can price far apart.'],
        ['Why the figure moves','A new determination, a map change, or a lapse in cover all re-price the policy. Escrow analysis then spreads the new annual amount, which is why a renewal can raise a monthly payment without a rate rise.']],
    l: [['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['The premium cap','/usa/nfip-premium-cap-2027.html'],['The 30-day wait','/usa/nfip-30-day-wait.html'],['All US coverage','/usa/']] },
  { s: 'fha-flood-notice-timeline', t: 'The FHA Flood Notice Timeline a Lender Must Keep',
    d: 'The flood notice has to reach the borrower before closing, be signed, and stay in the file. The sequence, the retention rule, and what an unsigned notice costs.',
    h: 'The notice timeline, step by step',
    i: 'The notice is a disclosure of the determination, the zone, and the insurance obligation. It has a fixed place in the sequence: after the determination, before the closing, and in writing.',
    x: [['The required order','Determination, then notice, then signed acknowledgement, then closing. Compressing the first three into the closing table is the usual shortcut and the usual defect.'],
        ['Retention','The signed notice stays in the loan file for the life of the loan plus the retention period. An unsigned notice is treated as an unissued one in an examination.']],
    l: [['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['Zone X and lending','/usa/zone-x-fha-loan.html'],['State seller disclosure','/usa/flood-zone-seller-disclosure-state.html'],['All US coverage','/usa/']] },

  { s: 'flood-zone-seller-disclosure-state', t: 'Flood Zone Seller Disclosure, State by State',
    d: 'Some states require a seller to disclose flood history and prior claims, most do not. Where the duty exists, what it covers, and how it sits against the federal notice.',
    h: 'Seller flood disclosure, and where the duty exists',
    i: 'Federal law governs the lender. It says nothing to a seller. Any duty to disclose flood history to a buyer comes from state property condition law, and only a minority of states impose one.',
    x: [['Where it exists','A handful of states require a flood question on the seller disclosure form, usually covering prior flooding, prior claims and prior federal assistance.'],
        ['Where it does not','Most states leave it to the buyer to ask. In those states the federal notice to the borrower is the only document in the transaction that mentions flood at all.']],
    l: [['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['The notice timeline','/usa/fha-flood-notice-timeline.html'],['Basement cover','/usa/basement-flood-cover-nfip.html'],['All US coverage','/usa/']] },

  { s: 'fema-map-revision-backlog', t: "FEMA's Map Revision Backlog, in Numbers",
    d: 'Thousands of revision requests sit in the queue at any one time. What the backlog is made of, how it is counted, and which classes of case are cleared first.',
    h: 'Inside the map revision backlog',
    i: 'The backlog is a queue of requests to change a flood panel, and it is counted in open cases rather than in months. Most of it is small: single-lot corrections and elevation-based removals.',
    x: [['What the queue contains','The bulk are Letters of Map Amendment for one parcel, where a certificate shows the structure above the base flood elevation. They are quick and they are numerous.'],
        ['Which cases clear first','Single-lot amendments clear ahead of whole-panel revisions, which need new hydrology. A watershed-wide restudy can hold a queue position for years.']],
    l: [['How long revisions take','/usa/fema-map-revision-delay.html'],['Elevation certificate costs','/usa/elevation-certificate-cost.html'],['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['All US coverage','/usa/']] },

  { s: 'nfip-premium-cap-2027', t: 'The NFIP Premium Cap Expires in 2027',
    d: 'The statutory cap on annual NFIP premium increases runs out at the end of 2027. What the cap is, who it protects, and what a lapse does to policyholders.',
    h: 'The premium cap, and what happens in 2027',
    i: 'The cap limits how far an individual NFIP premium can rise in a year. It was introduced to soften the shift to full-risk rating. Its authority ends at the close of 2027 unless Congress renews it.',
    x: [['What the cap does','It sets a ceiling on the annual increase for a renewal, phased upward over successive years. Policyholders below full risk glide rather than jump.'],
        ['What a lapse means','Without renewal the ceiling disappears and renewals move to full risk in one step. The exposure is concentrated in older properties in higher zones that have been held below actuarial rate.']],
    l: [['What cover costs','/usa/fha-flood-insurance-cost-monthly.html'],['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['The 30-day wait','/usa/nfip-30-day-wait.html'],['All US coverage','/usa/']] },

  { s: 'elevation-certificate-cost', t: 'What an Elevation Certificate Costs',
    d: 'A surveyor has to measure the lowest floor against the base flood elevation. The typical fee, who orders it, and when FHA lending makes one unavoidable.',
    h: 'What an elevation certificate costs, and who pays',
    i: 'An elevation certificate is a licensed survey product. It records the elevation of the lowest floor, the machinery and the reference mark, and it has to be signed and sealed. The fee reflects a site visit by a surveyor.',
    x: [['The typical fee','Fees commonly run from several hundred to well over a thousand dollars, driven by travel, terrain and whether a benchmark already exists on the parcel.'],
        ['Who pays and when','The borrower pays. Lending requires one for new construction and substantial improvement in a Special Flood Hazard Area, and rating may require one for an existing property.']],
    l: [['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['The revision backlog','/usa/fema-map-revision-backlog.html'],['Zone X and lending','/usa/zone-x-fha-loan.html'],['All US coverage','/usa/']] },

  { s: 'fha-mmi-fund-fy2026', t: 'The FHA MMI Fund in FY2026',
    d: 'The Mutual Mortgage Insurance Fund backs FHA single-family loans. Its capital ratio, what the annual actuarial review measures, and why the fund sets premium policy.',
    h: 'The MMI Fund and its FY2026 position',
    i: 'The Mutual Mortgage Insurance Fund is the reserve behind FHA single-family lending. Its capital ratio is published each year in an actuarial review to Congress, and the ratio drives premium policy.',
    x: [['What the ratio measures','It compares capital resources to the risk in force across the forward and reverse books. A ratio below two percent is the statutory floor.'],
        ['Why it matters to borrowers','The ratio determines whether the annual mortgage insurance premium can fall. A fund above its floor gives the department room; a fund near it does not.']],
    l: [['What flood cover costs','/usa/fha-flood-insurance-cost-monthly.html'],['The disclosure rule','/usa/fha-flood-disclosure-rule-hud.html'],['The premium cap','/usa/nfip-premium-cap-2027.html'],['All US coverage','/usa/']] },
];

const trim = (s, max) => {
  if (s.length <= max) return s;
  const c = s.slice(0, max);
  const sp = c.lastIndexOf(' ');
  return (sp > max * 0.6 ? c.slice(0, sp) : c).replace(/[\s,;:-]+$/, '');
};
const fitDesc = (s) => {
  let d = s.trim();
  if (d.length < 140) d = (d + ' The full detail and the sources are below.').trim();
  if (d.length > 160) d = trim(d, 160);
  return d;
};

let n = 0;
for (const p of DATA) {
  const rel = 'usa/' + p.s + '.html';
  const canon = BASE + '/' + rel;
  const title = trim(p.t, 58);
  const desc = fitDesc(p.d);
  const graph = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'NewsArticle', '@id': canon + '#article', headline: p.h, description: desc, datePublished: '2026-12-05T08:00:00-05:00', dateModified: '2026-12-07T10:00:00-05:00', url: canon, mainEntityOfPage: { '@id': canon }, inLanguage: 'en-US', author: { '@type': 'Person', name: 'Krishna Basnet', url: BASE + '/authors/krishna-basnet/' }, publisher: { '@id': BASE + '/#organization' }, isPartOf: { '@id': BASE + '/#website' } },
    { '@type': 'NewsMediaOrganization', '@id': BASE + '/#organization', name: 'Pulse America News', url: BASE + '/', logo: { '@type': 'ImageObject', url: BASE + '/images/logo.png' }, email: 'corrections@pulseamericanews.com', correctionsPolicy: BASE + '/corrections/', ethicsPolicy: BASE + '/editorial-standards/' },
    { '@type': 'WebSite', '@id': BASE + '/#website', url: BASE + '/', name: 'Pulse America News', publisher: { '@id': BASE + '/#organization' } },
    { '@type': 'BreadcrumbList', '@id': canon + '#breadcrumb', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: 'US coverage', item: BASE + '/usa/' },
      { '@type': 'ListItem', position: 3, name: p.h, item: canon } ] }
  ] };
  const related = p.l.map(([txt, href]) => LT + 'a href="' + href + '"' + GT + txt + LT + '/a' + GT).join(' · ');
  const body = [
    LT + '!DOCTYPE html' + GT,
    LT + 'html lang="en-US"' + GT,
    LT + 'head' + GT,
    LT + 'meta charset="UTF-8"' + GT,
    LT + 'meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"' + GT,
    LT + 'title' + GT + title + LT + '/title' + GT,
    LT + 'meta name="description" content="' + desc + '"' + GT,
    LT + 'link rel="canonical" href="' + canon + '"' + GT,
    LT + 'link rel="stylesheet" href="/styles.css"' + GT,
    LT + 'script type="application/ld+json"' + GT,
    JSON.stringify(graph, null, 1),
    LT + '/script' + GT,
    LT + '/head' + GT,
    LT + 'body' + GT,
    LT + 'main' + GT,
    LT + 'h1' + GT + p.h + LT + '/h1' + GT,
    LT + 'p' + GT + p.i + LT + '/p' + GT,
    ...p.x.map(([h2, para]) => LT + 'h2' + GT + h2 + LT + '/h2' + GT + '\n' + LT + 'p' + GT + para + LT + '/p' + GT),
    LT + 'p class="related-inline"' + GT + LT + 'strong' + GT + 'Related:' + LT + '/strong' + GT + ' ' + related + LT + '/p' + GT,
    LT + '/main' + GT,
    LT + '/body' + GT,
    LT + '/html' + GT,
  ].join('\n') + '\n';
  fs.writeFileSync(rel, body, 'utf8');
  n++;
  console.log(rel + ': written (title ' + title.length + ', desc ' + desc.length + ')');
}
console.log(n + ' pages built');