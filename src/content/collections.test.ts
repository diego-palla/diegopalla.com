import { describe, expect, it } from 'vitest';
import { z } from 'astro/zod';
import { experienceEntrySchema, projectEntrySchema } from '../schemas';
import experienceEn from './experience.en.json';
import experienceEs from './experience.es.json';
import experienceGl from './experience.gl.json';
import projectsEn from './projects.en.json';
import projectsEs from './projects.es.json';
import projectsGl from './projects.gl.json';
import aboutEn from './about.en.md?raw';
import aboutEs from './about.es.md?raw';
import aboutGl from './about.gl.md?raw';

/**
 * Gate UNIT-01: collection invariants. The same zod schemas that
 * `src/content.config.ts` plugs into the Astro collections are validated
 * here against the raw files, so a regression fails the unit suite even
 * before it can fail the build. Literals below are the approved facts of
 * docs/05-information-architecture.md (§4 timeline, §5 projects) — proper
 * nouns and identifiers that are identical in the three languages; no
 * translated copy is asserted.
 */

const languages = ['en', 'es', 'gl'] as const;

const experienceFiles = { en: experienceEn, es: experienceEs, gl: experienceGl };
const projectsFiles = { en: projectsEn, es: projectsEs, gl: projectsGl };
const aboutFiles = { en: aboutEn, es: aboutEs, gl: aboutGl };

const experienceListSchema = z.array(experienceEntrySchema);
const projectsListSchema = z.array(projectEntrySchema);

/** Approved timeline (05 §4): 13 entries, 9 organizations, 3 locations. */
const EXPERIENCE_ENTRY_COUNT = 13;
const APPROVED_ORGANIZATIONS = [
  'Plain Concepts',
  'TOKIOTA',
  'Softtek',
  'AracnoSoft',
  'SawadeeSoft Limited',
  'MN program Software de gestión',
  'Nextgal Soluciones Informáticas',
  'Liteyca',
  'PC-Bis',
] as const;
const APPROVED_LOCATIONS = ['A Coruña', 'Arteixo', 'Dublin'] as const;

/** Approved projects (05 §5): 8 cards, 5 linked, 3 featured, 4 tech labels. */
const PROJECT_ENTRY_COUNT = 8;
const APPROVED_PROJECT_URLS = [
  'https://worldremit.com',
  'https://mnprogramweb.net',
  'https://bicicoruna.es',
  'https://nextgal.es',
  'https://switchpoker.com',
] as const;
const FEATURED_PROJECT_IDS = ['laliga-dsp', 'imms-inditex', 'worldremit-services'] as const;
const APPROVED_TECH_LABELS = ['Data science', 'Android', 'iOS', 'Web', 'CRM'] as const;

/** Recursively collect every string leaf of a JSON value. */
function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

function parseOrThrow<T extends z.ZodTypeAny>(schema: T, data: unknown): z.infer<T> {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Schema validation failed: ${issues}`);
  }
  return parsed.data;
}

describe('experience collections (UNIT-01)', () => {
  for (const lang of languages) {
    it(`experience.${lang}.json validates with ${EXPERIENCE_ENTRY_COUNT} entries`, () => {
      const entries = parseOrThrow(experienceListSchema, experienceFiles[lang]);
      expect(entries).toHaveLength(EXPERIENCE_ENTRY_COUNT);
      expect(new Set(entries.map((entry) => entry.id)).size, 'ids are unique').toBe(
        EXPERIENCE_ENTRY_COUNT,
      );
    });
  }

  it('keeps ids and language-stable facts aligned across the three files', () => {
    const reference = parseOrThrow(experienceListSchema, experienceFiles.en);
    const referenceIds = new Set(reference.map((entry) => entry.id));
    for (const lang of ['es', 'gl'] as const) {
      const entries = parseOrThrow(experienceListSchema, experienceFiles[lang]);
      expect(new Set(entries.map((entry) => entry.id))).toEqual(referenceIds);
      for (const entry of entries) {
        const match = reference.find((candidate) => candidate.id === entry.id);
        expect(match, `entry ${entry.id} exists in every language`).toBeDefined();
        // Roles are translated per language; these facts are language-stable.
        expect(
          { org: entry.org, start: entry.start, end: entry.end, location: entry.location },
          `language-stable facts of ${entry.id} match across languages`,
        ).toEqual({ org: match!.org, start: match!.start, end: match!.end, location: match!.location });
      }
    }
  });

  it('uses exactly the approved organizations and locations', () => {
    for (const lang of languages) {
      const entries = parseOrThrow(experienceListSchema, experienceFiles[lang]);
      for (const entry of entries) {
        expect(APPROVED_ORGANIZATIONS).toContain(entry.org);
        expect(APPROVED_LOCATIONS).toContain(entry.location);
      }
      expect(new Set(entries.map((entry) => entry.org))).toEqual(new Set(APPROVED_ORGANIZATIONS));
    }
  });

  it('has exactly two open-ended entries per language', () => {
    for (const lang of languages) {
      const entries = parseOrThrow(experienceListSchema, experienceFiles[lang]);
      expect(entries.filter((entry) => entry.end === undefined || entry.end === null)).toHaveLength(2);
    }
  });
});

describe('projects collections (UNIT-01)', () => {
  for (const lang of languages) {
    it(`projects.${lang}.json validates with ${PROJECT_ENTRY_COUNT} entries`, () => {
      const entries = parseOrThrow(projectsListSchema, projectsFiles[lang]);
      expect(entries).toHaveLength(PROJECT_ENTRY_COUNT);
      expect(new Set(entries.map((entry) => entry.id)).size, 'ids are unique').toBe(
        PROJECT_ENTRY_COUNT,
      );
    });
  }

  it('keeps ids and titles aligned across the three files', () => {
    const reference = parseOrThrow(projectsListSchema, projectsFiles.en);
    const referenceIds = new Set(reference.map((entry) => entry.id));
    for (const lang of ['es', 'gl'] as const) {
      const entries = parseOrThrow(projectsListSchema, projectsFiles[lang]);
      expect(new Set(entries.map((entry) => entry.id))).toEqual(referenceIds);
      for (const entry of entries) {
        const match = reference.find((candidate) => candidate.id === entry.id);
        expect(match, `project ${entry.id} exists in every language`).toBeDefined();
        // Titles are proper nouns, identical in every language.
        expect(entry.title, `title of ${entry.id} is language-stable`).toBe(match!.title);
      }
    }
  });

  it('links exactly the five approved HTTPS domains', () => {
    for (const lang of languages) {
      const entries = parseOrThrow(projectsListSchema, projectsFiles[lang]);
      const urls = entries
        .map((entry) => entry.url)
        .filter((url): url is string => typeof url === 'string');
      expect(urls, `projects.${lang}.json has five links`).toHaveLength(APPROVED_PROJECT_URLS.length);
      for (const url of urls) {
        expect(url.startsWith('https://'), `${url} is absolute HTTPS`).toBe(true);
        expect(APPROVED_PROJECT_URLS).toContain(url);
      }
      // LaLiga DSP, IMMS — Inditex and MN Agenda carry no link.
      const unlinked = entries
        .filter((entry) => entry.url === undefined)
        .map((entry) => entry.id)
        .sort();
      expect(unlinked).toEqual(['imms-inditex', 'laliga-dsp', 'mn-agenda']);
    }
  });

  it('marks exactly the three client engagements as featured', () => {
    for (const lang of languages) {
      const entries = parseOrThrow(projectsListSchema, projectsFiles[lang]);
      const featured = entries
        .filter((entry) => entry.featured)
        .map((entry) => entry.id)
        .sort();
      expect(featured).toEqual([...FEATURED_PROJECT_IDS].sort());
    }
  });

  it('reuses only tech words from the approved descriptions', () => {
    for (const lang of languages) {
      const entries = parseOrThrow(projectsListSchema, projectsFiles[lang]);
      for (const entry of entries) {
        for (const label of entry.tech) {
          expect(APPROVED_TECH_LABELS).toContain(label);
        }
      }
    }
  });
});

describe('about collection (UNIT-01)', () => {
  it('has one markdown file per language declaring its lang and a summary', () => {
    for (const lang of languages) {
      const raw = aboutFiles[lang];
      expect(raw, `about.${lang}.md has a frontmatter block`).toMatch(/^---\r?\n[\s\S]*?\r?\n---/);
      expect(
        raw,
        `about.${lang}.md declares its language`,
      ).toMatch(new RegExp(`^lang:\\s*${lang}\\s*$`, 'm'));
      expect(raw, `about.${lang}.md has a non-empty summary`).toMatch(/^summary:\s*["'].+["']\s*$/m);
    }
  });
});

describe('content hygiene (UNIT-01)', () => {
  it('contains no empty strings in any data file', () => {
    for (const lang of languages) {
      for (const value of collectStrings(experienceFiles[lang])) {
        expect(value.trim(), `experience.${lang}.json has no empty strings`).not.toBe('');
      }
      for (const value of collectStrings(projectsFiles[lang])) {
        expect(value.trim(), `projects.${lang}.json has no empty strings`).not.toBe('');
      }
    }
  });
});
