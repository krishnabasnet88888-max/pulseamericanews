import fs from 'node:fs';
const LT = String.fromCharCode(60);
const GT = '>';
const RULE = '.blk{font:900 1.35rem/1.2 var(--serif);margin:2.2em 0 .7em;border-top:2px solid var(--ink);padding-top:.7em}';
for (const f of ['climate/index.html','culture/index.html','economy/index.html','uk/index.html']) {
  let h = fs.readFileSync(f, 'utf8');
  if (/class="blk"/.test(h)) { console.log('already has h2: ' + f); continue; }
  h = h.replace(LT + 'div class="grid"' + GT, LT + 'h2 class="blk"' + GT + 'Latest' + LT + '/h2' + GT + '\n' + LT + 'div class="grid"' + GT);
  h = h.replace(LT + '/style' + GT, RULE + LT + '/style' + GT);
  fs.writeFileSync(f, h, 'utf8');
  console.log('h2 inserted: ' + f);
}