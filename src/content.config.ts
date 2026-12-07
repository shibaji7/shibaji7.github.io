import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Essays. The SciComm Studio publisher will write into this folder (generator: scicomm-studio).
const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    dek: z.string().default(''),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    category: z.string().optional(),
    series: z.string().optional(),
    builds_on: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
    image: z.string().optional(),
    image_alt: z.string().default(''),
    linkedin_url: z.string().optional(),
    generator: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { writing };
