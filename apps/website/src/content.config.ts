import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

/**
 * LogoForge Release & Security Patch Announcements Schema.
 *
 * Synced with `CHANGELOG.md` and formatted in plain English per
 * `guides/ANNOUNCEMENTS_AND_RELEASES.md`.
 */
const announcements = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/announcements' }),
  schema: z.object({
    version: z.string(),
    title: z.string(),
    date: z.string(),
    category: z.enum(['release', 'security']),
    summary: z.string(),
    highlights: z.array(z.string()),
    securityNotes: z.array(z.string()).optional(),
  }),
});

export const collections = { announcements };
