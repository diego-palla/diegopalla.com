import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import {
  aboutSchema,
  experienceEntrySchema,
  hobbiesSchema,
  projectEntrySchema,
  skillClusterSchema,
} from './schemas';

/**
 * Content collections for the three site languages (ADR-003).
 *
 * - `about` / `hobbies`: one glob collection each over the three
 *   `<name>.<lang>.md` files; the entry id is the file stem
 *   (`about.en`, `hobbies.gl`, ...).
 * - `experience-*` / `projects-*` / `skills-*`: one collection per language,
 *   each backed by a single JSON array. The schemas are shared with the unit
 *   tests, so a file that stops matching fails both the build (gate
 *   BUILD-01) and the Vitest suite (gate UNIT-01).
 */

const about = defineCollection({
  loader: glob({
    pattern: 'about.*.md',
    base: './src/content',
    // Keep the file stem as the id ("about.en") instead of the default
    // URL slug ("abouten"), so pages can look up `about.<lang>` directly.
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: aboutSchema,
});

const hobbies = defineCollection({
  loader: glob({
    pattern: 'hobbies.*.md',
    base: './src/content',
    // Same stem-based id convention as `about` ("hobbies.<lang>").
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: hobbiesSchema,
});

const experienceEn = defineCollection({
  loader: file('src/content/experience.en.json'),
  schema: experienceEntrySchema,
});

const experienceEs = defineCollection({
  loader: file('src/content/experience.es.json'),
  schema: experienceEntrySchema,
});

const experienceGl = defineCollection({
  loader: file('src/content/experience.gl.json'),
  schema: experienceEntrySchema,
});

const projectsEn = defineCollection({
  loader: file('src/content/projects.en.json'),
  schema: projectEntrySchema,
});

const projectsEs = defineCollection({
  loader: file('src/content/projects.es.json'),
  schema: projectEntrySchema,
});

const projectsGl = defineCollection({
  loader: file('src/content/projects.gl.json'),
  schema: projectEntrySchema,
});

const skillsEn = defineCollection({
  loader: file('src/content/skills.en.json'),
  schema: skillClusterSchema,
});

const skillsEs = defineCollection({
  loader: file('src/content/skills.es.json'),
  schema: skillClusterSchema,
});

const skillsGl = defineCollection({
  loader: file('src/content/skills.gl.json'),
  schema: skillClusterSchema,
});

/**
 * Register the collections. Astro's content layer expects the `collections`
 * object as a named export of `src/content.config.ts`.
 */
export const collections = {
  about,
  hobbies,
  'experience-en': experienceEn,
  'experience-es': experienceEs,
  'experience-gl': experienceGl,
  'projects-en': projectsEn,
  'projects-es': projectsEs,
  'projects-gl': projectsGl,
  'skills-en': skillsEn,
  'skills-es': skillsEs,
  'skills-gl': skillsGl,
};
