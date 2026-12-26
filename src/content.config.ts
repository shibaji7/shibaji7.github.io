import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Optional text: the web admin may save an empty field as '' or null; treat both as missing.
const opt = () => z.string().nullish().transform((v) => v || undefined);

// Essays. The SciComm Studio publisher will write into this folder (generator: scicomm-studio).
const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    dek: z.string().nullish().transform((v) => v ?? ''),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    category: opt(),
    series: opt(),
    builds_on: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
    image: opt(),
    image_alt: z.string().nullish().transform((v) => v ?? ''),
    linkedin_url: opt(),
    generator: opt(),
    draft: z.boolean().default(false),
  }),
});

// Short news for the "What's new" strip on the home page (posts appear there by themselves).
const updates = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/updates' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    kind: z.string().default('Update'),
    text: z.string().nullish().transform((v) => v ?? ''),
    href: z.string(),
    image: opt(),
    hide: z.boolean().default(false),
  }),
});

export const collections = { writing, updates };
