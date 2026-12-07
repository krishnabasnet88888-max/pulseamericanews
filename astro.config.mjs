import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://pulseamericanews.com',
  trailingSlash: 'always',
  output: 'static',
  integrations: [mdx()],
  markdown: { shikiConfig: { theme: 'github-light' } },
});