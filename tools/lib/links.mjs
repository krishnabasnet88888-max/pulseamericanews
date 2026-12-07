#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { allPages, readSafe, links, urlToFile, resolvePath, rel, report } from './lib/util.mjs';

const strict = process.argv.includes('--strict');
const pages = new Set(await allPages());
const inbound = new Map([...pages].map((p) => [p, 0]));
const problems = [];

for (const file of pages) {
  const html = await readSafe(file);
  for (const href of links(html)) {
    if (/^(https?:)?\/\//.test(href)) continue;
    if (/^(mailto|tel|javascript):/.test(href)) continue;
    const target = urlToFile(href);
    if (!target) continue;
    const resolved = resolvePath(href);
    if (existsSync(resolved)) {
      if (inbound.has(resolved) && resolved !== file) inbound.set(resolved, inbound.get(resolved) + 1);
    } else {
      problems.push({ level: 'fatal', file: rel(file), msg: `404 → /${target}` });
    }
    if (href.endsWith('.html')) problems.push({ level: 'warn', file: rel(file), msg: `legacy .html link → ${href}` });
  }
}

for (const [page, count] of inbound) {
  if (count === 0 && rel(page).split('/').length > 2) {
    problems.push({ level: 'warn', file: rel(page), msg: 'orphan — no internal links' });
  }
}

const fatals = problems.filter((p) => p.level === 'fatal');
console.log(`\n${pages.size} pages, ${[...inbound.values()].filter((c) => c === 0).length} orphans, ${fatals.length} broken`);
report('links', problems, strict);