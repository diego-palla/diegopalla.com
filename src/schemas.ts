/**
 * Shared zod schemas for the content collections.
 *
 * This module deliberately avoids `astro:content` so the unit tests
 * (`src/content/collections.test.ts`, gate UNIT-01) can import the schemas
 * directly outside the Astro build. `src/content.config.ts` wires them into
 * the collections, so a file that stops matching its schema fails the build.
 */
import { z } from 'astro/zod';

/** Site languages (ADR-003: English default at `/`, ES and GL prefixed). */
export const languageSchema = z.enum(['en', 'es', 'gl']);

/** Locale-neutral `YYYY-MM` period used across the timeline. */
const yearMonthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected a YYYY-MM date.');

/**
 * Frontmatter of `src/content/about.<lang>.md`. The Markdown body below the
 * frontmatter is optional extra bio rendered after the `paragraphs`.
 */
export const aboutSchema = z.object({
  lang: languageSchema,
  summary: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).optional(),
});

/**
 * One timeline entry of `src/content/experience.<lang>.json`
 * (docs/05-information-architecture.md §4).
 *
 * `id` is required by Astro's `file()` loader, which needs a stable key per
 * array item; it is the same value in the three languages so entries can be
 * matched across them. `end` is absent or null for open-ended positions.
 */
export const experienceEntrySchema = z.object({
  id: z.string().min(1),
  role: z.string().min(1),
  org: z.string().min(1),
  start: yearMonthSchema,
  end: yearMonthSchema.nullable().optional(),
  location: z.string().min(1),
  note: z.string().min(1).optional(),
});

/**
 * One project card of `src/content/projects.<lang>.json`
 * (docs/05-information-architecture.md §5). `url` is optional: projects
 * without a public link carry none, and when present it must be absolute
 * HTTPS.
 */
export const projectEntrySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  tech: z.array(z.string().min(1)),
  url: z
    .string()
    .url()
    .regex(/^https:\/\//, 'Project links must be absolute HTTPS URLs.')
    .optional(),
  featured: z.boolean(),
});
