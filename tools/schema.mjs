import { readFile } from 'node:fs/promises';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { walkHtml, isHub } from './paths.mjs';

const strict = process.argv.includes('--strict');
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
const validate = ajv.compile(JSON.parse(await readFile('schemas/newsarticle.schema.json', 'utf8')));

const files = (await walkHtml()).filter(f => !isHub(f));
let bad = 0;

for (const file of files) {
  const html = await readFile(file, 'utf8');
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!blocks.length) { console.log(`MISSING ${file}`); bad++; continue; }
  for (const b of blocks) {
    let data;
    try { data = JSON.parse(b[1]); } catch (e) { console.log(`BADJSON ${file}: ${e.message}`); bad++; continue; }
    if (!validate(data)) { console.log(`INVALID ${file}\n  ${ajv.errorsText(validate.errors, { separator: '\n  ' })}`); bad++; }
    const art = data['@graph']?.find(n => n['@type'] === 'NewsArticle');
    if (art) {
      const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '').trim();
      if (h1 && art.headline !== h1) { console.log(`MISMATCH ${file}`); bad++; }
      if (art.dateModified && new Date(art.dateModified) <= new Date(art.datePublished)) { console.log(`DATES ${file}`); bad++; }
    }
  }
}

console.log(`\n${files.length} articles, ${bad} schema problems`);
process.exit(strict && bad ? 1 : 0);