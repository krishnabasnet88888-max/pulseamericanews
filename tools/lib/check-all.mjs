#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { allPages, readSafe, meta, canonical, h1s, dateOf, images, report, rel } from './lib/util.mjs';
import { LIMITS, SECTION_LABELS, SITE } from './config.mjs';

const strict = process.argv.includes('--strict');
const manifest = existsSync('public/images/manifest.json')
  ? JSON.parse(readFileSync('public/images/manifest.json', 'utf8')) : {};

const problems = [];
const pages = await allPages();

if (!pages.length) {
  console.error('No HTML in dist/. Run `npm run build` first.');
  process.exit(1);
}

for (const file of pages) {
  const html = await readSafe(file);
  const r = rel(file);
  const push = (level, msg) => problems.push({ level, file: r, msg });

  const robots = meta(html, 'robots');
  if (!robots || !/max-image-preview:\s*large/i.test(robots)) push('fatal', 'missing max-image-preview:large');

  const canon = canonical(html);
  if (!canon) push('fatal', 'no canonical');
  else {
    const expected = new URL(`/${r.replace(/index\.html$/, '').replace(/\.html$/, '')}`, SITE.origin).toString();
    if (canon !== expected && !canon.startsWith(expected)) push('fatal', `canonical mismatch: ${canon}`);
  }

  const heads = h1s(html);
  if (heads.length !== 1) push('fatal', `${heads.length} h1 elements`);
  const headline = heads[0] || '';
  if (headline.length > LIMITS.headlineMax) push('fatal', `headline ${headline.length} chars (max ${LIMITS.headlineMax})`);
  if (headline.length < 20) push('warn', 'headline under 20 chars');

  const ogTitle = meta(html, 'og:title', 'property');
  if (!ogTitle) push('warn', 'no og:title');

  const desc = meta(html, 'description');
  if (!desc) push('fatal', 'no meta description');
  else if (desc.length < LIMITS.dekMin) push('warn', 'description too short');
  else if (desc.length > LIMITS.dekMax) push('warn', 'description over 200 chars');

  const pub = dateOf(html);
  if (!pub) push('fatal', 'no publish date');
  else if (Number.isNaN(Date.parse(pub))) push('fatal', `unparseable date: ${pub}`);
  else if (Date.parse(pub) > Date.now() + 864e5) push('warn', 'publish date in future');

  if (!meta(html, 'article:author', 'property') && !html.match(/class=["'][^"']*author/i)) {
    push('fatal', 'no visible author');
  }

  const imgs = images(html);
  if (!imgs.length) push('fatal', 'no images');
  const hero = imgs[0];
  if (hero) {
    if (!hero.alt || hero.alt.length < 15) push('warn', 'hero alt short or missing');
    if (hero.src.startsWith('/images/')) {
      const key = hero.src.replace(/^\/images\//, '').replace(/-\d+\.(avif|webp|jpg)$/, '');
      const m = manifest[key];
      if (!m) push('fatal', `hero not in manifest: ${hero.src}`);
      else if (!m.variants?.[LIMITS.heroMinWidth]) push('fatal', `no ${LIMITS.heroMinWidth}px derivative for ${key}`);
    }
  }

  if (!/<script[^>]+application\/ld\+json/i.test(html)) push('fatal', 'no JSON-LD');

  const faqCount = (html.match(/itemprop=["']acceptedAnswer["']/g) || []).length;
  if (faqCount < LIMITS.faqMin) push('fatal', `${faqCount} FAQ answers (min ${LIMITS.faqMin})`);

  const section = r.split('/')[0];
  if (!SECTION_LABELS[section]) push('fatal', `unknown section dir: ${section}`);

  if (/%[0-9a-f]{2}/i.test((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '')) {
    push('warn', 'percent-encoding in title');
  }

  const relTimes = (html.match(/\b\d+\s*(hours?|mins?|minutes?)\s+ago\b/gi) || []).length;
  if (relTimes && pub && !Number.isNaN(Date.parse(pub)) && Date.now() - Date.parse(pub) > 6 * 3600e3) {
    push('warn', `${relTimes} relative timestamps on a ${Math.round((Date.now() - Date.parse(pub)) / 3600e3)}h old page`);
  }
}

console.log(`\nChecked ${pages.length} pages.`);
report('check', problems, strict);