#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://pulseamericanews.com';
const LT = String.fromCharCode(60);
const SKIP = new Set(['public','tools','images','build','schemas','data','assets','node_modules','img','_ops']);

function walk(d, o = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.nojekyll') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, o); }
    else if (e.name.endsWith('.html')) o.push(path.relative(process.cwd(), p).replace(/\\/g, '/'));
  }
  return o;
}

let n = 0;
for (const rel of walk('.')) {
  let h = fs.readFileSync(rel, 'utf8');
  const before = h;
  const dir = path.posix.dirname(rel);
  h = h.replace(/(href|src)=(["'])([^"']+)\2/g, (m, attr, q, v) => {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/|#|\?)/i.test(v)) return m;
    let r = path.posix.resolve('/', dir === '.' ? '' : dir, v);
    if (r.endsWith('/index.html')) r = r.slice(0, -'index.html'.length);
    return attr + '=' + q + r + q;
  });
  if (h !== before) { fs.writeFileSync(rel, h, 'utf8'); n++; }
}
console.log(n + ' pages: relative links -> root-absolute');

// tag descriptions
const TAGS = {
  'tag/elevation-certificate/index.html': 'Every Pulse America News story tagged elevation certificate, newest first: FEMA map revisions, surveyor fees and the certificate FHA lending requires.',
  'tag/fema/index.html': 'Every Pulse America News story tagged FEMA, newest first: map revisions, the LOMR backlog and the federal flood programme behind both of them.',
  'tag/fha/index.html': 'Every Pulse America News story tagged FHA, newest first: the flood disclosure rule, the MMI fund and the certificate rules lenders apply at closing.',
  'tag/flood-insurance/index.html': 'Every Pulse America News story tagged flood insurance, newest first: NFIP pricing, the waiting period, basement cover and the 2027 premium cap.',
  'tag/nfip/index.html': 'Every Pulse America News story tagged NFIP, newest first: premium caps, waiting periods, claim denials and the programme the HUD rule sits on.',
};
for (const [rel, desc] of Object.entries(TAGS)) {
  if (!fs.existsSync(rel)) continue;
  let h = fs.readFileSync(rel, 'utf8');
  if (/name=["']description["']/i.test(h)) h = h.replace(/(name=["']description["'][^>]*content=["'])[^"']*/, '$1' + desc);
  else h = h.replace(new RegExp(LT + '/head', 'i'), LT + 'meta name="description" content="' + desc + '"' + LT + '/head');
  fs.writeFileSync(rel, h, 'utf8');
  console.log(rel + ': description ' + desc.length);
}

// flood-zone canonical pointing at 404
{
  const f = 'tag/flood-zone/index.html';
  if (fs.existsSync(f)) {
    let h = fs.readFileSync(f, 'utf8');
    h = h.replace(/(rel=["']canonical["'][^>]*href=["'])[^"']*/, '$1' + BASE + '/tag/flood-zone/');
    fs.writeFileSync(f, h, 'utf8');
    console.log('flood-zone canonical fixed');
  }
}
console.log('done');