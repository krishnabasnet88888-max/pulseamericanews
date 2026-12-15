import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { CONTENT_DIRS, SKIP_DIRS, ROOT } from '../config.mjs';

export async function walk(dir, out = []) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name).replace(/\\/g, '/');
    if (e.isDirectory()) await walk(full, out);
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

export async function allPages() {
  const files = [];
  for (const d of CONTENT_DIRS) await walk(path.join(ROOT, d), files);
  return files;
}

export function rel(file) {
  return file.startsWith(`${ROOT}/`) ? file.slice(ROOT.length + 1) : file;
}

const metaRe = (attr, name) =>
  new RegExp(`<meta[^>]+${attr}=["']${name}["'][^>]*content=["']([^"']*)["']`, 'i');
const metaReRev = (attr, name) =>
  new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*${attr}=["']${name}["']`, 'i');

export function meta(html, name, attr = 'name') {
  return (html.match(metaRe(attr, name)) || html.match(metaReRev(attr, name)) || [])[1] || null;
}

export function canonical(html) {
  return (html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']*)["']/i) || [])[1] || null;
}

export function h1s(html) {
  return [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => strip(m[1]));
}

export function strip(s) {
  return String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

export function dateOf(html) {
  const raw = meta(html, 'article:published_time', 'property') || meta(html, 'datePublished');
  const t = (html.match(/<time[^>]+datetime=["']([^"']+)["']/i) || [])[1];
  return raw || t || null;
}

export function modifiedOf(html) {
  return meta(html, 'article:modified_time', 'property') || meta(html, 'dateModified') || null;
}

export function jsonLdBlocks(html) {
  return [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((m) => { try { return JSON.parse(m[1]); } catch { return null; } })
    .filter(Boolean);
}

export function images(html) {
  return [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => {
    const tag = m[0];
    return {
      src: (tag.match(/src=["']([^"']+)["']/i) || [])[1] || null,
      width: Number((tag.match(/width=["'](\d+)["']/i) || [])[1]) || null,
      alt: (tag.match(/alt=["']([^"']*)["']/i) || [])[1] ?? null,
    };
  }).filter((i) => i.src);
}

export function links(html) {
  return [...html.matchAll(/<a\b[^>]*href=["']([^"'#][^"']*)["']/gi)].map((m) => m[1]);
}

export function urlToFile(u) {
  const clean = u.split('#')[0].split('?')[0];
  if (clean.endsWith('/')) return `${clean}index.html`.replace(/^\//, '');
  return clean.replace(/^\//, '');
}

export function resolvePath(u) {
  return path.join(ROOT, urlToFile(u));
}

export const red = (s) => `\x1b[31m${s}\x1b[0m`;
export const yellow = (s) => `\x1b[33m${s}\x1b[0m`;
export const green = (s) => `\x1b[32m${s}\x1b[0m`;
export const dim = (s) => `\x1b[2m${s}\x1b[0m`;

export function report(name, problems, strict) {
  const fatal = problems.filter((p) => p.level === 'fatal');
  const warn = problems.filter((p) => p.level === 'warn');
  console.log(`\n${name}: ${fatal.length} fatal, ${warn.length} warn`);
  for (const p of problems) console.log(`  ${p.level === 'fatal' ? red('FAIL') : yellow('WARN')} ${p.file} — ${p.msg}`);
  if (strict && fatal.length) process.exit(1);
  return fatal.length;
}

export async function readSafe(f) {
  try { return await readFile(f, 'utf8'); } catch { return ''; }
}