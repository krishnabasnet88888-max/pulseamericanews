export const SITE = {
  name: 'Pulse America News',
  domain: 'https://pulseamericanews.com',
  locale: 'en-US',
  publisherLogo: '/brand/logo-600.png',
  corrections: 'corrections@pulseamericanews.com',
  twitter: '@pulseamerica',
};

export const ADS = {
  enabled: true,
  popunder: '//pl00000000.profitablecpmrate.com/aa/bb/cc/aabbcc.js',
  socialBar: '//pl00000000.profitablecpmrate.com/dd/ee/ff/ddeeff.js',
  bannerKey: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6',
  popunderCapHours: 24,
};

export const SECTIONS = {
  usa: 'USA',
  world: 'World',
  'current-affairs': 'Current Affairs',
  health: 'Health',
  technology: 'Technology',
  sports: 'Sports',
  'sex-education': 'Sex Education',
  'net-worth': 'Net Worth',
  'mortgage-rates': 'Mortgage Rates',
  insurance: 'Insurance',
} as const;

export type Section = keyof typeof SECTIONS;

export const NAV: Section[] = ['usa', 'world', 'current-affairs', 'health', 'technology', 'sports'];

export const DOORWAYS: Section[] = ['net-worth', 'mortgage-rates', 'insurance'];