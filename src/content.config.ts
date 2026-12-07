import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { SECTIONS } from './config';

const SECTION_KEYS = Object.keys(SECTIONS) as [string, ...string[]];

export const collections = {
  articles: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/articles' }),
    schema: z.object({
      headline: z.string().min(20).max(100),
      dek: z.string().min(40).max(200),
      section: z.enum(SECTION_KEYS),
      tier: z.enum(['fast', 'deep']),
      published: z.coerce.date(),
      updated: z.coerce.date().optional(),
      author: z.string(),
      authorUrl: z.string().startsWith('/authors/'),
      hero: z.string().startsWith('/images/'),
      heroAlt: z.string().min(20),
      heroCredit: z.string().min(3),
      entities: z.array(z.string()).min(1),
      cpm: z.number().min(0).max(20).default(2),
      faq: z.array(z.object({ q: z.string().min(10), a: z.string().min(20) })).min(3).max(5),
      sources: z.array(z.string().url()).min(2),
    }),
  }),
};