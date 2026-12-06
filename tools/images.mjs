import sharp from 'sharp';
import { readdir, mkdir, writeFile } from 'node:fs/promises';
import { join, parse } from 'node:path';

const SRC = 'images/src', OUT = 'images/out', WIDTHS = [400, 800, 1600];
await mkdir(OUT, { recursive: true });
const manifest = {};

let src = [];
try { src = await readdir(SRC); } catch { console.log('no images/src, skipping'); process.exit(0); }

for (const f of src) {
  if (!/\.(jpe?g|png)$/i.test(f)) continue;
  const { name } = parse(f);
  const input = join(SRC, f);
  const { width: w0 } = await sharp(input).metadata();
  manifest[name] = { height: null, files: [] };
  for (const w of WIDTHS.filter(w => w <= w0)) {
    for (const [fmt, opts] of [['avif', { quality: 52 }], ['webp', { quality: 72 }]]) {
      const file = `${name}-${w}.${fmt}`;
      await sharp(input).resize({ width: w }).toFormat(fmt, opts).toFile(join(OUT, file));
      manifest[name].files.push({ file, w });
    }
  }
  const meta = await sharp(input).resize({ width: 1600 }).toBuffer({ resolveWithObject: true });
  manifest[name].height = meta.info.height;
}

await writeFile('images/manifest.json', JSON.stringify(manifest, null, 2));
console.log(`built ${Object.keys(manifest).length} images`);