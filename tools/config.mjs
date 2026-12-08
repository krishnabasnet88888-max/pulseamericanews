export const ROOT = '.';

export const SITE = {
  origin: 'https://pulseamericanews.com',
  name: 'Pulse America News',
  locale: 'en-US',
  logo: '/brand/logo-600.png',
  corrections: '/corrections/',
  standards: '/standards/',
};

export const CONTENT_DIRS = [
  'usa', 'world', 'current-affairs', 'health', 'technology', 'sports',
  'sex-education', 'au', 'uk',
];

export const SECTION_LABELS = {
  usa: 'USA', world: 'World', 'current-affairs': 'Current Affairs',
  health: 'Health', technology: 'Technology', sports: 'Sports',
  'sex-education': 'Sex Education', au: 'Australia', uk: 'UK',
};

export const DOORWAYS = ['net-worth', 'mortgage-rates', 'insurance'];

export const LIMITS = {
  headlineMax: 100, heroMinWidth: 1200, heroIdealWidth: 1600,
  dekMin: 40, dekMax: 200, faqMin: 3, sourcesMin: 2,
  newsWindowHours: 48, newsMaxUrls: 1000,
};

export const IMAGE_WIDTHS = [800, 1200, 1600];
export const IMAGE_FORMATS = ['avif', 'webp', 'jpg'];

export const IMAGE_HOST_ALLOW = ['images.pulseamericanews.com', 'pulseamericanews.com'];

export const SKIP_DIRS = new Set([
  'node_modules', '.git', '.vscode', 'tools', 'images', 'lite', 'pgp',
  'tip-line', 'brand', 'pulse-american', 'dist',
]);