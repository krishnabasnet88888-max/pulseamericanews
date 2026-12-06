import { spawnSync } from 'node:child_process';
import { walkHtml } from './paths.mjs';

const strict = process.argv.includes('--strict');
const files = await walkHtml();
let failed = 0;

for (const f of files) {
  const r = spawnSync(process.execPath, ['tools/check.mjs', f, ...(strict ? ['--strict'] : [])], { encoding: 'utf8' });
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.status !== 0) failed++;
}

console.log(`\n${files.length} pages, ${failed} failing`);
process.exit(strict && failed ? 1 : 0);