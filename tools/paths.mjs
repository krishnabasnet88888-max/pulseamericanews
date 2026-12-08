import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

const SKIP = new Set(['public', 'node_modules', '.git', '.github', 'build', 'images', 'tools', '.lighthouseci']);

export async function walkHtml(root = '.') {
  const out = [];
  async function rec(dir) {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      if (SKIP.has(e.name)) continue;
      const p = join(dir, e.name);
      if (e.isDirectory()) await rec(p);
      else if (e.name.endsWith('.html')) out.push(p.replace(/\\/g, '/').replace(/^\.\//, ''));
    }
  }
  await rec(root);
  return out.sort();
}

export const isHub = (p) => /(^|\/)index\.html$/.test(p);