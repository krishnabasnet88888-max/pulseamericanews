import fs from 'node:fs';
const LT = String.fromCharCode(60);
const FILES = ['au/lmi-vs-fha-flood.html','uk/cmhc-vs-fha-flood.html','world/canada/cmhc-vs-fha-flood.html'];
const clean = (s) => s.replace(new RegExp(LT + '[^>]+>', 'g'), ' ').replace(/\s+/g, ' ').trim();
const sents = (h) => {
  const body = (h.match(new RegExp(LT + 'main[\\s\\S]*?' + LT + '/main')) || [''])[0];
  return clean(body).split(/(?<=[.!?])\s+/).filter((s) => s.length > 40);
};
const sets = {};
for (const f of FILES) {
  const h = fs.readFileSync(f, 'utf8');
  const title = clean((h.match(new RegExp(LT + 'title' + '>([\\s\\S]*?)' + LT + '/title')) || [,''])[1]);
  const h1 = clean((h.match(new RegExp(LT + 'h1[^>]*>([\\s\\S]*?)' + LT + '/h1')) || [,''])[1]);
  const words = clean(h).split(/\s+/).length;
  sets[f] = new Set(sents(h));
  console.log(f + '\n  title: ' + title + '\n  h1: ' + h1 + '\n  words: ' + words + '\n  sentences: ' + sets[f].size);
}
console.log('--- pairwise shared sentences ---');
for (let i = 0; i < FILES.length; i++) for (let j = i + 1; j < FILES.length; j++) {
  const a = sets[FILES[i]], b = sets[FILES[j]];
  let shared = 0; for (const s of a) if (b.has(s)) shared++;
  const pct = Math.round((shared / Math.min(a.size, b.size)) * 100);
  console.log(FILES[i] + ' ~ ' + FILES[j] + ': ' + shared + ' shared, ' + pct + '% of the shorter');
}