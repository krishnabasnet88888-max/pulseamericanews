import fs from 'node:fs';
import path from 'node:path';
const SKIP = new Set(['tools','public','images','build','schemas','data','assets','node_modules']);
function walk(d, o = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.nojekyll') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, o); }
    else if (e.name.endsWith('.html')) o.push(path.relative(process.cwd(), p).replace(/\\/g, '/'));
  }
  return o;
}
let bad = 0;
for (const f of walk('.')) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bsrc=["'](\/images\/[^"']+)["']/g)) {
    if (!fs.existsSync(path.join(process.cwd(), m[1]))) { console.log(f + ' -> ' + m[1]); bad++; }
  }
}
console.log(bad + ' missing image files');
if (bad) process.exitCode = 1;