import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, relative, join, dirname } from 'node:path';
import { walkHtml } from './paths.mjs';

const strict = process.argv.includes('--strict');
const root = resolve('.');
const files = await walkHtml();
const broken = [];

for (const f of files) {
  const html = await readFile(f, 'utf8');
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const href = m[1].split(/[?#]/)[0];
    if (!href || /^(https?:|mailto:|tel:|\/\/)/.test(href)) continue;
    let target = href.startsWith('/')
      ? join(root, href)
      : resolve(root, dirname(f), href);
    if (!target.startsWith(root)) target = join(root, relative(root, target).replace(/^(\.\.\/)+/, ''));
    if (!existsSync(target) && !existsSync(join(target, 'index.html')) && !existsSync(target + '.html'))
      broken.push(`${f} -> ${href}`);
  }
}

if (broken.length) console.log(broken.join('\n'));
console.log(`\n${files.length} pages, ${broken.length} broken links`);
process.exit(strict && broken.length ? 1 : 0);