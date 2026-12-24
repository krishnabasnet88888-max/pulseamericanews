import { readFile } from 'node:fs/promises';
import { isHub } from './paths.mjs';

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const file = args.find(a => !a.startsWith('--'))?.replace(/\\/g, '/');
if (!file) { console.error('usage: check.mjs <file> [--strict]'); process.exit(2); }

const html = await readFile(file, 'utf8');
const allowed = new Set(JSON.parse(await readFile('build/classes.json', 'utf8')));
const fail = [];
const warn = [];

const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '';
const desc = html.match(/name="description"\s+content="([^"]*)"/)?.[1] ?? '';
const h1s = [...html.matchAll(/<h1[^>]*>/g)].length;
const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '').trim() ?? '';
const canon = html.match(/rel="canonical"\s+href="([^"]+)"/)?.[1] ?? '';
const heads = [...html.matchAll(/"headline":\s*"((?:[^"\\]|\\.)*)"/g)].map(m => m[1]).filter(h => !/^(https?:|mailto:|tel:|#|javascript:)/.test(h));

const used = new Set();
for (const m of html.matchAll(/\sclass="([^"]+)"/g))
  for (const c of m[1].split(/\s+/).filter(Boolean)) used.add(c);
for (const c of [...used].sort()) if (!allowed.has(c)) fail.push(`unknown class .${c}`);

if (!title) fail.push('missing <title>');
else if (title.length > 60) fail.push(`title ${title.length} chars (max 60)`);

if (!desc) fail.push('missing meta description');
else if (desc.length < 140 || desc.length > 160) fail.push(`description ${desc.length} chars (140-160)`);

if (h1s !== 1) fail.push(`${h1s} h1 elements (need 1)`);
if (!canon) fail.push('missing canonical');
else {
  const canonPath = canon.replace(/^https?:\/\/[^/]+/, '').replace(/\.html$/, '').replace(/\/$/, '');
  const selfPath = ('/' + file).replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '');
  if (canonPath !== selfPath) warn.push(`canonical not self-referencing: ${canon}`);
}

if (!/name="viewport"[^>]*viewport-fit=cover/.test(html)) fail.push('viewport missing viewport-fit=cover');
if (heads.length && !heads.includes(h1)) fail.push('schema headline != h1');

if (!isHub(file)) {
  if (!/"dateModified"/.test(html)) fail.push('article missing dateModified');
  const links = [...html.matchAll(/href="(\/[^"#?]*)"/g)].map(m => m[1]).filter(h => !/^(https?:|mailto:|tel:|#|javascript:)/.test(h));
  if (links.length < 3) fail.push(`${links.length} internal links (need 3+)`);
}

for (const m of html.matchAll(/<img\b[^>]*>/g)) {
  const tag = m[0];
  if (!/\swidth="\d+"/.test(tag) || !/\sheight="\d+"/.test(tag)) fail.push(`img missing width/height: ${tag.slice(0, 60)}`);
  if (!/\salt="[^"]*"/.test(tag)) fail.push(`img missing alt: ${tag.slice(0, 60)}`);
}

const order = [...html.matchAll(/<h([1-4])[^>]*>/g)].map(m => +m[1]);
for (let i = 1; i < order.length; i++)
  if (order[i] - order[i - 1] > 1) { fail.push(`heading jump h${order[i - 1]} to h${order[i]}`); break; }

const label = fail.length ? 'FAIL' : warn.length ? 'WARN' : 'OK';
console.log(`${label} ${file}${fail.length ? '\n  ' + fail.join('\n  ') : ''}${warn.length ? '\n  ' + warn.join('\n  ') : ''}`);

if (fail.length && strict) process.exit(1);
