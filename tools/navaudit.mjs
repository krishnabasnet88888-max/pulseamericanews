import fs from 'node:fs';
import path from 'node:path';
const SKIP = new Set(['public','tools','images','build','schemas','data','assets','node_modules','img','_ops','.git']);
function walk(d, o = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, o); }
    else if (e.name.endsWith('.html')) o.push(path.relative(process.cwd(), p).replace(/\\/g, '/'));
  }
  return o;
}
const has = [];
const missing = [];
for (const f of walk('.')) {
  const h = fs.readFileSync(f, 'utf8');
  if (/class="pnav"/.test(h)) has.push(f);
  else missing.push(f + (/( console.log('  ' + m));