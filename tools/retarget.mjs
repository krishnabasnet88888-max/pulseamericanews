#!/usr/bin/env node
import fs from 'node:fs';

const MAP = {
  'technology/ai-bar-exam-stanford': '/technology/',
  'technology/financial-services-breach-200m': '/technology/',
  'technology/starship-crewed-lunar-orbit': '/technology/',
  'technology/vision-pro-2-sells-out': '/technology/',
  'sports/lakers-celtics-game-six': '/sports/',
  'sports/usmnt-world-cup-qualification': '/sports/',
  'sports/sinner-french-open-title': '/sports/',
  'sex-education/understanding-consent-guide': '/sex-education/',
  'sex-education/reproductive-health-education-gaps': '/sex-education/',
  'sex-education/lgbtq-youth-healthcare-access': '/sex-education/',
  'current-affairs/fed-rate-cuts-q3-signal': '/current-affairs/',
  'current-affairs/gen-z-mental-health-hearing': '/current-affairs/',
  'current-affairs/student-loan-forgiveness-appeal': '/current-affairs/',
  'health/lgbtq-youth-healthcare-access': '/health/',
  'sex-education/understanding-consent-guide/': '/health/',
};

const FILES = ['index.html', 'world/index.html', 'health/index.html', 'current-affairs/index.html', 'sex-education/index.html'];

for (const f of FILES) {
  if (!fs.existsSync(f)) continue;
  let h = fs.readFileSync(f, 'utf8');
  const before = h;
  let n = 0;
  for (const [slug, hub] of Object.entries(MAP)) {
    for (const form of ['/' + slug + '/', '/' + slug + '.html']) {
      const re = new RegExp('href="' + form.replace(/[/.]/g, '\\$&') + '"', 'g');
      h = h.replace(re, () => { n++; return 'href="' + hub + '"'; });
    }
  }
  if (h !== before) {
    fs.writeFileSync(f, h, 'utf8');
    console.log(f + ': ' + n + ' card links retargeted');
  }
}

const ww = 'news/water-wars-article.html';
if (fs.existsSync(ww)) {
  let h = fs.readFileSync(ww, 'utf8');
  const before = h;
  h = h.replace(/water-refugees-drought-home-prices\/index\.html/g, 'water-refugees-drought-home-prices.html');
  if (h !== before) { fs.writeFileSync(ww, h, 'utf8'); console.log(ww + ': water-refugees links fixed'); }
}