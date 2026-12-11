#!/usr/bin/env node
import { readFile } from 'node:fs/promises';

const DONOR = 'usa/data-center-threshold-calculator.html';
const FILES = [
  'usa/basement-flood-cover-nfip.html',
  'usa/elevation-certificate-cost.html',
  'usa/fema-map-revision-backlog.html',
  'usa/fema-map-revision-delay.html',
  'usa/fha-flood-certificate.html',
  'usa/fha-flood-insurance-cost-monthly.html',
  'usa/fha-flood-notice-timeline.html',
  'usa/fha-mmi-fund-fy2026.html',
  'usa/flood-zone-seller-disclosure-state.html',
  'usa/nfip-30-day-wait.html',
  'usa/nfip-premium-cap-2027.html',
  'usa/zone-x-fha-loan.html',
  'usa/khaya-cook-county-ar15-reach.html',
  'economy/november-payrolls-participation-drop.html',
  'technology/neocloud-capex-forecast-cut.html',
  'current-affairs/baaja-section-2107-ferc-clock.html',
];

const grab = (h, re) => (h.match(re) || [])[1]?.trim() ?? null;
const text = (s) => (s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function fields(f) {
  const h = await readFile(f, 'utf8');
  return {
    title: grab(h, /<title>([\s\S]*?)<\/title>/i),
    h1: text(grab(h, /<h1[^>]*>([\s\S]*?)<\/h1>/i)),
    desc: grab(h, /<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)/i),
    ogImage: grab(h, /<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']*)/i),
    ldHeadline: grab(h, /"headline":"([^"]*)"/),
    ldImage: grab(h, /"image":\[?"([^"]*)"/),
    pub: grab(h, /"datePublished":"([^"]*)"/),
  };
}

const donor = await fields(DONOR);
const LABELS = {
  title: 'title', h1: 'h1', desc: 'meta description', ogImage: 'og:image',
  ldHeadline: 'JSON-LD headline', ldImage: 'JSON-LD image', pub: 'datePublished',
};

let total = 0;
for (const f of FILES) {
  const cur = await fields(f);
  const same = Object.keys(LABELS).filter((k) => cur[k] === donor[k]);
  total += same.length;
  if (!same.length) { console.log(`DONE  ${f}`); continue; }
  console.log(`CLONE ${f}`);
  for (const k of same) console.log(`        still donor: ${LABELS[k]}`);
}

console.log(`\n${total} donor fields left across ${FILES.length} files`);