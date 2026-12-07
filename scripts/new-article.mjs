#!/usr/bin/env node
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const argSlug = process.argv[2];

const slug = argSlug || (await rl.question('slug: ')).trim();
const headline = (await rl.question('headline (<=100 chars): ')).trim();
if (headline.length > 100) { console.error(`Headline is ${headline.length} chars`); process.exit(1); }
const dek = (await rl.question('dek (40-200 chars): ')).trim();
const section = (await rl.question('section: ')).trim();
const author = (await rl.question('author [Daniel Reyes]: ')).trim() || 'Daniel Reyes';
const authorUrl = `/authors/${author.toLowerCase().replace(/[^a-z]+/g, '-')}/`;
const entity = (await rl.question('primary entity: ')).trim();
const cpm = Number((await rl.question('cpm [2]: ')).trim()) || 2;
const imgPath = (await rl.question('hero image path in src/assets/: ')).trim();
rl.close();

if (!existsSync(path.join('src/assets', imgPath))) {
  console.error(`Missing image: src/assets/${imgPath} (must be >= 1600px wide)`);
  process.exit(1);
}

const faq = [
  { q: `${headline.replace(/[.?]$/, '')} — what happened?`, a: 'PLACEHOLDER — one sentence with the number.' },
  { q: 'Who does this affect?', a: 'PLACEHOLDER — name the group, the geography, the size.' },
  { q: 'What happens next?', a: 'PLACEHOLDER — the dated next step.' },
];

const fm = `---
headline: ${JSON.stringify(headline)}
dek: ${JSON.stringify(dek)}
section: ${section}
tier: fast
published: ${new Date().toISOString()}
author: ${JSON.stringify(author)}
authorUrl: ${authorUrl}
hero: ../../assets/${imgPath}
heroAlt: ${JSON.stringify(entity + ' — scene photo')}
heroCredit: 'Photo: PLACEHOLDER'
entities:
  - ${JSON.stringify(entity)}
cpm: ${cpm}
faq:
${faq.map((f) => `  - q: ${JSON.stringify(f.q)}\n    a: ${JSON.stringify(f.a)}`).join('\n')}
sources:
  - https://example.gov/placeholder
  - https://example.org/placeholder
---

import AdSlot from '../../components/AdSlot.astro';

THE NUMBER. Open with the figure, the date, the place. One sentence. No wind-up.

Second paragraph: who it hits and how hard. Third: the source and what it does not say.

<AdSlot position="inline1" />

## What happened

Three short paragraphs. Facts only.

## What it means

One paragraph. Consequence, not commentary.

<AdSlot position="inline2" />

## What happens next

The dated next step.
`;

await mkdir('src/content/articles', { recursive: true });
await writeFile(path.join('src/content/articles', `${slug}.mdx`), fm);
console.log(`Created src/content/articles/${slug}.mdx`);