import { readFile, writeFile } from 'node:fs/promises';

const files = [
  'au/lmi-vs-fha-flood.html',
  'uk/cmhc-vs-fha-flood.html',
  'world/canada/cmhc-vs-fha-flood.html',
];

for (const f of files) {
  let html = await readFile(f, 'utf8');

  html = html.replace(
    /(<script[^>]+application\/ld\+json[^>]*>)([\s\S]*?)(<\/script>)/gi,
    (m, a, b, c) => {
      try {
        const j = JSON.parse(b);
        const nodes = j['@graph'] ?? [j];
        let changed = false;
        for (const n of nodes) {
          if (!/Article/.test(n['@type'] ?? '')) continue;
          if (!n.datePublished) n.datePublished = new Date().toISOString();
          n.dateModified = new Date(new Date(n.datePublished).getTime() + 1000).toISOString();
          changed = true;
        }
        return changed ? a + JSON.stringify(j) + c : m;
      } catch (e) {
        console.log('parse fail', f, e.message);
        return m;
      }
    }
  );

  html = html.replace(
    /(<meta[^>]+property=["']article:modified_time["'][^>]*content=["'])([^"']*)(["'])/i,
    (m, a, b, c) => a + new Date(new Date(b).getTime() + 1000).toISOString() + c
  );

  await writeFile(f, html);
  console.log('fixed', f);
}