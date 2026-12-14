import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// Bản dịch tiếng Anh: src/content/translations/en/<slug>.md → id "en/<slug>".
// Ngày, tag, draft lấy từ bản gốc tiếng Việt.
const translations = defineCollection({
  loader: glob({ pattern: 'en/*.md', base: './src/content/translations' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
  }),
});

export const collections = { posts, translations };
