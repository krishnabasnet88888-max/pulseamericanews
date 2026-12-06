import sharp from 'sharp';

const icon = 'favicon.svg';
for (const [out, size] of [['favicon-32x32.png', 32], ['apple-touch-icon.png', 180]]) {
  await sharp(icon, { density: 384 }).resize(size, size).png().toFile(out);
  console.log(`wrote ${out}`);
}