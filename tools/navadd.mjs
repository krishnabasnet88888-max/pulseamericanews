import fs from 'node:fs';
import path from 'node:path';
const LT = String.fromCharCode(60);
const GT = '>';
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
const src = fs.readFileSync('usa/index.html', 'utf8');
const navRaw = (src.match(new RegExp(LT + 'nav class="pnav"[\\s\\S]*?' + LT + '/nav' + GT)) || [''])[0];
if (!navRaw) { console.error('no nav source'); process.exit(1); }
const SEC = { usa: '/usa', world: '/world', au: '/au', ca: '/ca', 'current-affairs': '/current-affairs', economy: '/economy', health: '/health', 'sex-education': '/sex-education', technology: '/technology', sports: '/sports', climate: '/climate', culture: '/culture', brief: '/brief', authors: '/authors' };
let n = 0;
for (const f of walk('.')) {
  let h = fs.readFileSync(f, 'utf8');
  if (/class="pnav"/.test(h)) continue;
  const seg = f.split('/')[0];
  const cur = SEC[seg] || null;
  let nav = navRaw.replace(' aria-current="page"', '');
  if (cur) nav = nav.replace('href="' + cur + '"', 'href="' + cur + '" aria-current="page"');
  const block = LT + 'a class="skip" href="#main"' + GT + 'Skip to content' + LT + '/a' + GT + '\n' + nav + '\n';
  if (!/]*>/i.test(h)) { console.log('SKIP (no body): ' + f); continue; }
  h = h.replace(/(]*>)/i, '$1\n' + block);
  if (!/nav-footer\.css/.test(h)) h = h.replace(new RegExp(LT + '/head' + GT, 'i'), LT + 'link rel="stylesheet" href="/nav-footer.css"' + GT + '\n' + LT + '/head' + GT);
  fs.writeFileSync(f, h, 'utf8');
  n++;
  console.log('nav added: ' + f);
}
console.log(n + ' pages given the shared nav');