import { describe, expect, it } from 'vitest';
import { z } from 'astro/zod';
import { experienceEntrySchema, projectEntrySchema, skillClusterSchema } from '../schemas';
import aboutEn from './about.en.md?raw';
import aboutEs from './about.es.md?raw';
import aboutGl from './about.gl.md?raw';
import experienceEn from './experience.en.json';
import experienceEs from './experience.es.json';
import experienceGl from './experience.gl.json';
import hobbiesEn from './hobbies.en.md?raw';
import hobbiesEs from './hobbies.es.md?raw';
import hobbiesGl from './hobbies.gl.md?raw';
import projectsEn from './projects.en.json';
import projectsEs from './projects.es.json';
import projectsGl from './projects.gl.json';
import skillsEn from './skills.en.json';
import skillsEs from './skills.es.json';
import skillsGl from './skills.gl.json';

/**
 * Gate UNIT-01: collection invariants. The same zod schemas that
 * `src/content.config.ts` plugs into the Astro collections are validated
 * here against the raw files, so a regression fails the unit suite even
 * before it can fail the build. Literals below are the approved facts of
 * docs/05-information-architecture.md (§4 timeline, §5 projects) and the
 * owner-approved MF-07 competence list — proper nouns and identifiers that
 * are identical in the three languages; no translated copy is asserted.
 */

const languages = ['en', 'es', 'gl'] as const;

const experienceFiles = { en: experienceEn, es: experienceEs, gl: experienceGl };
const projectsFiles = { en: projectsEn, es: projectsEs, gl: projectsGl };
const skillsFiles = { en: skillsEn, es: skillsEs, gl: skillsGl };
const aboutFiles = { en: aboutEn, es: aboutEs, gl: aboutGl };
const hobbiesFiles = { en: hobbiesEn, es: hobbiesEs, gl: hobbiesGl };

const experienceListSchema = z.array(experienceEntrySchema);
const projectsListSchema = z.array(projectEntrySchema);
const skillsListSchema = z.array(skillClusterSchema);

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

/**
 * Owner-approved competence list (MF-07, T-035): language-neutral labels,
 * identical and verbatim in the three skills collections. Their union must
 * equal this list exactly — no extra skill, none missing.
 */
const APPROVED_COMPETENCES = [
  'AI',
  'SDD',
  'DDD',
  'Cloud',
  'DevOps',
  'Delivery',
  'Expectation Management',
  'Communication',
  'Budget Management',
  'Product Ownership',
  'Business Context',
  'Continuous Improvement',
  'Agile',
  'SCRUM',
  'Lean',
  'Feedback Culture',
  'Clean Code',
  'SOLID',
  'YAGNI',
  'Innovation',
] as const;

/** Approved skill clusters (MF-07, T-035): four ids across the two areas. */
const SKILL_CLUSTER_COUNT = 4;

/** Recursively collect every string leaf of a JSON value. */
function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

function parseOrThrow<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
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

  it('keeps the current role title untranslated in es and gl (T-036)', () => {
    for (const lang of ['es', 'gl'] as const) {
      const entries = parseOrThrow(experienceListSchema, experienceFiles[lang]);
      const current = entries.find((entry) => entry.id === 'plain-concepts-2023-11');
      expect(current, 'the plain-concepts-2023-11 entry exists').toBeDefined();
      expect(current!.role, `experience.${lang}.json role of plain-concepts-2023-11`).toBe(
        'Engineering Manager',
      );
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

  it('drops the Azure IoT bootcamp from every language (T-036)', () => {
    for (const lang of languages) {
      expect(
        aboutFiles[lang],
        `about.${lang}.md must not mention the Azure IoT bootcamp`,
      ).not.toMatch(/azure\s+iot/i);
    }
  });

  it('keeps the Universidade da Coruña degrees in every language (T-036)', () => {
    for (const lang of languages) {
      expect(aboutFiles[lang], `about.${lang}.md keeps the education line`).toContain(
        'Universidade da Coruña',
      );
    }
  });

  it('keeps the es and gl summaries headed by the untranslated role (T-036)', () => {
    for (const lang of ['es', 'gl'] as const) {
      const summary = /^summary:\s*["']([^"']+)["']\s*$/m.exec(aboutFiles[lang]);
      expect(summary, `about.${lang}.md declares a summary`).not.toBeNull();
      expect(
        summary![1],
        `the about.${lang} summary starts with "Engineering Manager"`,
      ).toMatch(/^Engineering Manager/);
      expect(aboutFiles[lang], `the about.${lang} copy keeps "Engineering Manager"`).toContain(
        'Engineering Manager',
      );
    }
  });

  it('moves the football coaching sentence out of the about bodies (T-035)', () => {
    for (const lang of languages) {
      expect(aboutFiles[lang], `about.${lang}.md must not carry the football fact`).not.toMatch(
        /UEFA\s*B|football|f[úu]tbol/i,
      );
    }
  });
});

describe('hobbies collection (UNIT-01, T-035)', () => {
  it('has one markdown file per language declaring its lang', () => {
    for (const lang of languages) {
      const raw = hobbiesFiles[lang];
      expect(raw, `hobbies.${lang}.md has a frontmatter block`).toMatch(/^---\r?\n[\s\S]*?\r?\n---/);
      expect(
        raw,
        `hobbies.${lang}.md declares its language`,
      ).toMatch(new RegExp(`^lang:\\s*${lang}\\s*$`, 'm'));
      const body = raw.replace(/^---[\s\S]*?---/, '').trim();
      expect(body, `hobbies.${lang}.md has a non-empty body`).not.toBe('');
    }
  });

  it('carries the approved football coaching fact in every language', () => {
    for (const lang of languages) {
      expect(hobbiesFiles[lang], `hobbies.${lang}.md mentions the UEFA B credential`).toMatch(
        /UEFA\s*B/,
      );
    }
  });
});

describe('skills collections (UNIT-01, T-035)', () => {
  for (const lang of languages) {
    it(`skills.${lang}.json validates with the four approved clusters`, () => {
      const clusters = parseOrThrow(skillsListSchema, skillsFiles[lang]);
      expect(clusters).toHaveLength(SKILL_CLUSTER_COUNT);
      expect(new Set(clusters.map((cluster) => cluster.id)).size, 'cluster ids are unique').toBe(
        SKILL_CLUSTER_COUNT,
      );
      expect(
        clusters.filter((cluster) => cluster.area === 'skills').length,
        `skills.${lang}.json holds clusters of the "skills" area`,
      ).toBeGreaterThan(0);
      expect(
        clusters.filter((cluster) => cluster.area === 'methodology').length,
        `skills.${lang}.json holds clusters of the "methodology" area`,
      ).toBeGreaterThan(0);
      for (const cluster of clusters) {
        expect(cluster.items.length, `cluster "${cluster.id}" has at least one item`).toBeGreaterThan(
          0,
        );
      }
    });

    it(`covers exactly the approved twenty competences in skills.${lang}.json`, () => {
      const clusters = parseOrThrow(skillsListSchema, skillsFiles[lang]);
      const items = clusters.flatMap((cluster) => cluster.items);
      expect(items.sort(), `skills.${lang}.json item union`).toEqual([...APPROVED_COMPETENCES].sort());
      expect(new Set(items).size, `skills.${lang}.json items are unique`).toBe(
        APPROVED_COMPETENCES.length,
      );
    });
  }

  it('keeps the cluster id sets identical across the three files', () => {
    const reference = parseOrThrow(skillsListSchema, skillsFiles.en);
    const referenceIds = new Set(reference.map((cluster) => cluster.id));
    for (const lang of ['es', 'gl'] as const) {
      const clusters = parseOrThrow(skillsListSchema, skillsFiles[lang]);
      expect(new Set(clusters.map((cluster) => cluster.id))).toEqual(referenceIds);
    }
  });

  it('keeps the language-neutral competence items identical across languages', () => {
    const reference = parseOrThrow(skillsListSchema, skillsFiles.en);
    for (const lang of ['es', 'gl'] as const) {
      const clusters = parseOrThrow(skillsListSchema, skillsFiles[lang]);
      for (const cluster of clusters) {
        const match = reference.find((candidate) => candidate.id === cluster.id);
        expect(match, `cluster ${cluster.id} exists in every language`).toBeDefined();
        expect(
          [...cluster.items].sort(),
          `items of ${cluster.id} are language-neutral in skills.${lang}.json`,
        ).toEqual([...match!.items].sort());
      }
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
      for (const value of collectStrings(skillsFiles[lang])) {
        expect(value.trim(), `skills.${lang}.json has no empty strings`).not.toBe('');
      }
    }
  });
});
