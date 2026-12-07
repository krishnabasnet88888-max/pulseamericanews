#!/usr/bin/env node
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const CPM = [
  [/\b(mortgage|refinanc|home equity|insurance|premium|tariff|net worth|salary|pension|401k|ira)\b/i, 14],
  [/\b(electricity|utility|gas price|heating|energy bill|rent|property tax|inflation|fed rate|layoff)\b/i, 11],
  [/\b(crypto|bitcoin|ethereum|stock|nasdaq|s&p|earnings|dividend)\b/i, 9],
  [/\b(medicare|medicaid|drug|vaccine|health insurance|hospital|cancer|fda)\b/i, 7],
  [/\b(ai|chip|semiconductor|data center|cyber|breach|spacex|nasa)\b/i, 6],
  [/\b(election|senate|congress|supreme court|immigration|border|tariff)\b/i, 5],
  [/\b(nfl|nba|mlb|nhl|playoff|super bowl|world cup|olympic)\b/i, 2.5],
  [/\b(celebrity|kardashian|taylor swift|royal|movie|box office|album)\b/i, 1.8],
];
const cpmFor = (t) => { for (const [re, v] of CPM) if (re.test(t)) return v; return 2; };

const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; PulseDesk/1.0)' };
const STOP = new Set(['the','a','an','of','in','to','and','for','on','as','at','by','with','is','are','was','were','be','from','that','this','it','its']);

const slugify = (t) =>
  t.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-')
    .filter((w) => !STOP.has(w)).slice(0, 8).join('-');

const entity = (t) => {
  const caps = t.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*/g);
  return caps && caps.length ? caps.sort((a, b) => b.length - a.length)[0] : t.split(' ').slice(0, 2).join(' ');
};

async function trends() {
  const out = [];
  try {
    const r = await fetch('https://trends.google.com/trending/rss?geo=US', { headers: UA });
    const xml = await r.text();
    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const title = (m[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/) || [])[1]?.trim();
      const traffic = (m[1].match(/<ht:approx_traffic>([\d,+]+)/) || [])[1] || '200';
      if (!title) continue;
      out.push({ query: title, volume: parseInt(traffic.replace(/[^\d]/g, ''), 10) || 200, velocity: 2, source: 'trends' });
    }
  } catch (e) { console.error('trends fail', e.message); }
  return out;
}

async function reddit() {
  const out = [];
  try {
    const r = await fetch('https://www.reddit.com/r/all/rising.json?limit=60', { headers: UA });
    const j = await r.json();
    for (const c of j?.data?.children ?? []) {
      const d = c.data;
      if (!d || d.over_18 || d.stickied) continue;
      out.push({ query: d.title.slice(0, 140), volume: d.ups ?? 100, velocity: 2, source: 'reddit' });
    }
  } catch (e) { console.error('reddit fail', e.message); }
  return out;
}

const FEEDS = [
  'https://feeds.apnews.com/rss/apf-topnews',
  'https://feeds.bbci.co.uk/news/world/rss.xml',
  'https://www.theguardian.com/us-news/rss',
  'https://feeds.npr.org/1001/rss.xml',
  'https://moxie.foxnews.com/google-publisher/latest.xml',
  'https://rss.cnn.com/rss/cnn_topstories.rss',
  'https://feeds.content.dowjones.io/public/rss/RSSUSnews',
  'https://www.cbsnews.com/latest/rss/main',
  'https://abcnews.go.com/abcnews/topstories',
  'https://www.nbcnews.com/feed',
  'https://feeds.washingtonpost.com/rss/national',
  'https://www.politico.com/rss/politicopicks.xml',
  'https://www.axios.com/feeds/feed.rss',
  'https://feeds.bloomberg.com/politics/news.rss',
  'https://www.cnbc.com/id/100003114/device/rss/rss.html',
];

async function feeds() {
  const out = [];
  await Promise.all(FEEDS.map(async (url) => {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(6000) });
      const xml = await r.text();
      for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
        const title = (m[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/) || [])[1]?.trim();
        if (title && title.length > 25) out.push({ query: title, volume: 150, velocity: 1, source: new URL(url).hostname });
      }
    } catch {}
  }));
  return out;
}

const today = new Date().toISOString().slice(0, 10);
const dir = 'queue';
await mkdir(dir, { recursive: true });

const seenFile = 'scripts/seen.json';
const seen = existsSync(seenFile) ? JSON.parse(await readFile(seenFile, 'utf8')) : {};
const live = new Set((await readdir('src/content/articles').catch(() => []))
  .map((f) => f.replace(/\.mdx$/, '').toLowerCase()));

const all = [...(await trends()), ...(await reddit()), ...(await feeds())];
const scored = new Map();

for (const c of all) {
  const slug = slugify(c.query);
  if (!slug || slug.length < 6) continue;
  if (live.has(slug)) continue;
  if (seen[slug] && Date.now() - seen[slug] < 7 * 864e5) continue;
  const score = Math.round(c.volume * cpmFor(c.query) * c.velocity) / 100;
  const prev = scored.get(slug);
  if (!prev || score > prev.score) {
    scored.set(slug, { score, slug, query: c.query, entity: entity(c.query), cpm: cpmFor(c.query), source: c.source });
  }
}

const rows = [...scored.values()].sort((a, b) => b.score - a.score).slice(0, 40);
const csv = ['score,slug,entity,cpm,source,query',
  ...rows.map((r) => [r.score, r.slug, `"${r.entity}"`, r.cpm, r.source, `"${r.query.replace(/"/g, "'")}"`].join(','))
].join('\n');

await writeFile(path.join(dir, `${today}.csv`), csv);
for (const r of rows) seen[r.slug] = Date.now();
await writeFile(seenFile, JSON.stringify(seen, null, 0));

console.log(`Wrote ${rows.length} topics to queue/${today}.csv`);