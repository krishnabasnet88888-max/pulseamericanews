import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const SKIP = new Set(['tools', 'public', 'images', 'build', 'schemas', 'data', 'assets', 'node_modules']);

async function walk(dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.nojekyll') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) await walk(p, out); }
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const css = (await readFile('styles.css', 'utf8'))
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/url\([^)]*\)/g, '');

const fromCss = new Set([...css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]));
const classes = new Set(fromCss);

for (const f of await walk('.')) {
  const html = await readFile(f, 'utf8');
  for (const m of html.matchAll(/\sclass="([^"]+)"/g))
    for (const c of m[1].split(/\s+/).filter(Boolean)) classes.add(c);
}

await mkdir('build', { recursive: true });
await writeFile('build/classes.json', JSON.stringify([...classes].sort(), null, 2));
await writeFile('build/classes-in-css.json', JSON.stringify([...fromCss].sort(), null, 2));
console.log(`whitelisted ${classes.size} classes (${fromCss.size} in styles.css, ${classes.size - fromCss.size} inline-only)`);