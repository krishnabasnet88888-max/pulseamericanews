#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';

const csv = await readFile('migration/urls.csv', 'utf8');
const lines = csv.split('\n').slice(1).filter(Boolean);
const out = lines.map((line) => {
  const [oldUrl, newUrl] = line.split(',').map((s) => s.trim());
  return `${oldUrl}  ${newUrl}  301`;
});
await writeFile('public/_redirects', out.join('\n') + '\n');
console.log(`Wrote ${out.length} redirects`);