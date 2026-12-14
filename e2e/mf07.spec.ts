import { expect, test, type Locator, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { en } from '../src/i18n/en';
import { es } from '../src/i18n/es';
import { gl } from '../src/i18n/gl';
import { AA_NORMAL_TEXT, contrastRatio, formatRgba, type Rgba } from './contrast';
import { ROUTES } from './routes';

/**
 * MF-07 acceptance scenarios (T-030...T-037): palette with mixed accents,
 * widened layout with full-bleed section bands, compressed experience, split
 * projects, in-page menu, floating contact menu, the new skills / methodology
 * / hobbies sections and the copy refinements.
 *
 * Every scenario is derived from the MF-07 contract pinned in the
 * orchestration brief and the owner-approved scope recorded in
 * docs/progress.md (decision log, 2026-12-09). The pinned DOM contract:
 *
 * - tokens: --color-surface-alt, --color-accent-2, --color-accent-3,
 *   --color-accent-soft in both themes (and in the zero-JS fallback);
 * - layout: --container-max = 72rem, a `.container` inside `main > .hero` and
 *   every `main > section`, full-bleed `.band` sections (`.band--tint` on
 *   #skills, #experience and #hobbies);
 * - experience: 3 timeline entries + a `.subsection-title` and a
 *   `.compact-list` of 10 `.compact-row` (13 rendered entries in total);
 * - projects: 3 featured cards + a `.subsection-title` and a `.compact-list`
 *   of 5 `.compact-row`;
 * - `nav.section-nav` with 7 ordered links and `aria-current="true"` on the
 *   current one; `div.contact-fab` with a `<details>` menu;
 * - 7 sections in the order about, skills, methodology, experience, projects,
 *   hobbies, contact; `#skills`/`#methodology` render clusters from
 *   `src/content/skills.<lang>.json` with one decorative `svg.diagram` each;
 *   `#hobbies` renders `src/content/hobbies.<lang>.md`.
 *
 * Most of this does not exist on master yet: the new scenarios are expected
 * RED until the Implementer ships MF-07. A handful of pins are regression
 * guards that already hold on master (no overflow, the 13-entry total, the
 * eight project titles, no menu chrome on the 404 pages, the education line,
 * the English header role) and are expected to stay green. The scenarios read
 * the expected values from the content files at run time, so the spec stays
 * language-neutral and never embeds site copy beyond the approved,
 * language-neutral list below.
 */

const DICTIONARIES = { en, es, gl } as const;
type Lang = keyof typeof DICTIONARIES;

/**
 * Reads a nested dictionary key. The MF-07 copy (`sectionNav.*`, the new
 * `sections.*`, `experience.earlier`, `projects.more`, `contact.fab*`) does
 * not exist yet, so a missing key fails the test with an actionable message
 * instead of comparing against `undefined`.
 */
function dictString(lang: Lang, keyPath: string): string {
  const value = keyPath.split('.').reduce<unknown>((node, key) => {
    if (node === null || typeof node !== 'object') return undefined;
    return (node as Record<string, unknown>)[key];
  }, DICTIONARIES[lang]);
  expect(
    typeof value === 'string' && value.trim().length > 0,
    `src/i18n/${lang}.ts must define a non-empty "${keyPath}"`,
  ).toBe(true);
  return value as string;
}

/** Escapes a string so it can be embedded in a RegExp. */
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Matches when the accessible name CONTAINS the visible label, ignoring case:
 * the WCAG 2.5.3 (Label in Name) criterion.
 */
function containsVisibleLabel(visible: string): RegExp {
  return new RegExp(escapeRegExp(visible), 'i');
}

// ---------------------------------------------------------------------------
// Approved, language-neutral facts pinned by this spec
// ---------------------------------------------------------------------------

/** Section ids in their required document order (FR-01 as extended in MF-07). */
const SECTION_IDS = [
  'about',
  'skills',
  'methodology',
  'experience',
  'projects',
  'hobbies',
  'contact',
] as const;

/** Sections that must sit on the tinted band (--color-surface-alt). */
const TINTED_SECTIONS: readonly string[] = ['skills', 'experience', 'hobbies'];

/** Owner-approved competence list (language-neutral, identical on 3 routes). */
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

/** The two approved profile destinations (docs/04 §2). */
const LINKEDIN = 'https://es.linkedin.com/in/diegopalla';
const GITHUB = 'https://github.com/diego-palla';

/** Localized 404 routes (no landing-page chrome on them). */
const NOT_FOUND_PATHS = ['/404.html', '/es/404/', '/gl/404/'] as const;

/** Every palette token that must exist in both themes (existing + MF-07). */
const PALETTE_TOKENS = [
  '--color-bg',
  '--color-surface',
  '--color-surface-alt',
  '--color-text',
  '--color-text-muted',
  '--color-accent',
  '--color-accent-2',
  '--color-accent-3',
  '--color-accent-soft',
  '--color-border',
] as const;

/** Tokens introduced by MF-07 (must also exist in the zero-JS fallback). */
const MF07_TOKENS = ['--color-surface-alt', '--color-accent-2', '--color-accent-3', '--color-accent-soft'] as const;

/** Text tokens under the AA contract against every surface. */
const AA_TEXT_TOKENS = ['--color-text', '--color-text-muted', '--color-accent', '--color-accent-2'] as const;

/** Surfaces the AA contract is measured against. */
const AA_BACKGROUND_TOKENS = ['--color-bg', '--color-surface', '--color-surface-alt'] as const;

// ---------------------------------------------------------------------------
// Content collections read at run time (language-neutral expectations)
// ---------------------------------------------------------------------------

interface ExperienceEntry {
  id: string;
  role: string;
  org: string;
  start: string;
  end?: string;
  location: string;
  note?: string;
}

interface ProjectEntry {
  id: string;
  title: string;
  description: string;
  tech: string[];
  featured?: boolean;
  url?: string;
}

interface SkillCluster {
  id: string;
  area: 'skills' | 'methodology';
  title: string;
  items: string[];
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Reads a repository file, failing with an actionable message when absent. */
function readContentFile(relativePath: string): string {
  const file = path.join(repoRoot, relativePath);
  if (!fs.existsSync(file)) {
    throw new Error(`missing content file ${relativePath} (expected from MF-07 / T-035)`);
  }
  return fs.readFileSync(file, 'utf8');
}

function readContentJson<T>(lang: string, name: string): T {
  return JSON.parse(readContentFile(`src/content/${name}.${lang}.json`)) as T;
}

const experienceOf = (lang: string) => readContentJson<ExperienceEntry[]>(lang, 'experience');
const projectsOf = (lang: string) => readContentJson<ProjectEntry[]>(lang, 'projects');
const skillsOf = (lang: string) => readContentJson<SkillCluster[]>(lang, 'skills');

/** Experience entries, newest first (the order the timeline continues in). */
function newestFirst(entries: ExperienceEntry[]): ExperienceEntry[] {
  return [...entries].sort((first, second) => second.start.localeCompare(first.start));
}

/** Strips the most common inline Markdown syntax so file lines can be matched. */
function markdownToPlain(line: string): string {
  return line
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/^\s*[-+]\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Meaningful lines of the hobbies body (Markdown stripped, short lines ignored). */
function hobbiesLines(lang: string): string[] {
  const source = readContentFile(`src/content/hobbies.${lang}.md`);
  const body = source.replace(/^---[\s\S]*?---/, '');
  return body
    .split('\n')
    .map(markdownToPlain)
    .filter((line) => line.split(/\s+/).length >= 4);
}

// ---------------------------------------------------------------------------
// DOM helpers
// ---------------------------------------------------------------------------

/**
 * Resolves an element's computed background color. CSS colors are normalized
 * to sRGB bytes through a 1×1 canvas, so any color syntax the browser accepts
 * (hex, rgb, oklch…) yields exact channels for the contrast math of
 * `./contrast`.
 */
async function ownBackground(page: Page, selector: string): Promise<Rgba> {
  return page.evaluate((sel) => {
    const element = document.querySelector(sel);
    if (!element) throw new Error(`no element matches "${sel}"`);
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('the 2d canvas is unavailable');
    context.fillStyle = getComputedStyle(element).backgroundColor;
    context.fillRect(0, 0, 1, 1);
    const data = context.getImageData(0, 0, 1, 1).data;
    return { r: data[0], g: data[1], b: data[2], a: data[3] / 255 };
  }, selector);
}

/** A design token resolved to its raw declaration and sRGB color. */
interface TokenSample {
  raw: string;
  color: Rgba;
}

/** Reads CSS custom properties off `:root` and resolves each to sRGB. */
async function readTokens(
  page: Page,
  names: readonly string[],
): Promise<Record<string, TokenSample>> {
  return page.evaluate((tokenNames) => {
    const root = getComputedStyle(document.documentElement);
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('the 2d canvas is unavailable');
    const toRgba = (css: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = 'rgba(0, 0, 0, 0)';
      context.fillStyle = css;
      context.fillRect(0, 0, 1, 1);
      const data = context.getImageData(0, 0, 1, 1).data;
      return { r: data[0], g: data[1], b: data[2], a: data[3] / 255 };
    };
    const samples: Record<string, { raw: string; color: ReturnType<typeof toRgba> }> = {};
    for (const name of tokenNames) {
      const raw = root.getPropertyValue(name).trim();
      samples[name] = { raw, color: toRgba(raw) };
    }
    return samples;
  }, names);
}

/** Asserts every matched control is at least 24×24 CSS px (WCAG 2.2 AA, 2.5.8). */
async function expectMinTargetSize(locator: Locator, label: string): Promise<void> {
  const count = await locator.count();
  expect(count, `${label}: expected at least one control`).toBeGreaterThan(0);
  for (let index = 0; index < count; index++) {
    const box = await locator.nth(index).boundingBox();
    expect(box, `${label} #${index}: no bounding box (not rendered?)`).not.toBeNull();
    if (!box) continue;
    expect(box.width, `${label} #${index}: width ${box.width}px < 24px`).toBeGreaterThanOrEqual(24);
    expect(box.height, `${label} #${index}: height ${box.height}px < 24px`).toBeGreaterThanOrEqual(24);
  }
}

/** No horizontal overflow: the document must fit the viewport width exactly. */
async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const widths = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(
    widths.document,
    `document scrollWidth ${widths.document}px > viewport ${widths.viewport}px`,
  ).toBeLessThanOrEqual(widths.viewport);
  expect(
    widths.body,
    `body scrollWidth ${widths.body}px > viewport ${widths.viewport}px`,
  ).toBeLessThanOrEqual(widths.viewport);
}

/** Asserts that `secondSelector` matches an element after `firstSelector` in the DOM. */
async function expectDomOrder(page: Page, firstSelector: string, secondSelector: string): Promise<void> {
  const failure = await page.evaluate(([first, second]) => {
    const before = document.querySelector(first);
    const after = document.querySelector(second);
    if (!before) return `no element matches "${first}"`;
    if (!after) return `no element matches "${second}"`;
    const following = before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING;
    return following ? null : `"${second}" does not follow "${first}" in the DOM`;
  }, [firstSelector, secondSelector] as const);
  expect(failure, failure ?? `DOM order ${firstSelector} -> ${secondSelector}`).toBeNull();
}

/** Non-empty direct text of an element decides whether its color is a text color. */
async function decorativeTextColors(page: Page): Promise<{ used: string[]; declared: Record<string, string> }> {
  return page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('the 2d canvas is unavailable');
    const toRgba = (css: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = 'rgba(0, 0, 0, 0)';
      context.fillStyle = css;
      context.fillRect(0, 0, 1, 1);
      const data = context.getImageData(0, 0, 1, 1).data;
      return `${data[0]},${data[1]},${data[2]},${data[3]}`;
    };
    const declared: Record<string, string> = {};
    for (const name of ['--color-accent-3', '--color-accent-soft']) {
      const raw = root.getPropertyValue(name).trim();
      // Empty when undeclared: the caller asserts the tokens exist before the
      // ban list is meaningful (a missing token must not pass vacuously).
      declared[name] = raw ? toRgba(raw) : '';
    }
    const banned = new Set(Object.values(declared).filter(Boolean));
    const used: string[] = [];
    for (const element of document.querySelectorAll('body *')) {
      const hasText = [...element.childNodes].some(
        (node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim().length > 0,
      );
      if (!hasText) continue;
      const color = toRgba(getComputedStyle(element).color);
      if (banned.has(color)) used.push(`${element.tagName.toLowerCase()} "${(element.textContent ?? '').trim().slice(0, 30)}"`);
    }
    return { used, declared };
  });
}

/** A rectangle in CSS pixels, as returned by Playwright bounding boxes. */
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

function boxesOverlap(first: Box, second: Box): boolean {
  return (
    first.x < second.x + second.width &&
    second.x < first.x + first.width &&
    first.y < second.y + second.height &&
    second.y < first.y + first.height
  );
}

// ---------------------------------------------------------------------------
// T-030/T-031/T-032: palette (mixed accents, model (a); no theme selector)
// ---------------------------------------------------------------------------

for (const theme of ['light', 'dark'] as const) {
  test.describe(`palette in the ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test('declares every token as an opaque color', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const tokens = await readTokens(page, PALETTE_TOKENS);
      for (const name of PALETTE_TOKENS) {
        expect.soft(tokens[name].raw, `${name} must be declared in the ${theme} theme`).not.toBe('');
        expect
          .soft(tokens[name].color.a, `${name} (${tokens[name].raw}) must be opaque`)
          .toBe(1);
      }
    });

    test('keeps AA contrast for every text token on every surface', async ({ page }) => {
      await page.goto('/');
      const tokens = await readTokens(page, [...AA_TEXT_TOKENS, ...AA_BACKGROUND_TOKENS]);
      for (const text of AA_TEXT_TOKENS) {
        for (const background of AA_BACKGROUND_TOKENS) {
          const ratio = contrastRatio(tokens[text].color, tokens[background].color);
          expect
            .soft(
              ratio,
              `${text} (${tokens[text].raw}) on ${background} (${tokens[background].raw}) in the ${theme} theme: ${ratio.toFixed(
                2,
              )}:1 must be >= ${AA_NORMAL_TEXT}:1`,
            )
            .toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
        }
      }
    });

    test('never uses the decorative tokens as a text color', async ({ page }) => {
      await page.goto('/');
      const { used, declared } = await decorativeTextColors(page);
      for (const [name, value] of Object.entries(declared)) {
        expect.soft(value, `${name} must be declared before its usage is meaningful`).not.toBe('');
      }
      expect(used, 'accent-3 and accent-soft are decorative only (never text color)').toEqual([]);
    });
  });
}

test.describe('palette structure', () => {
  test('widens --container-max from 52rem to 72rem', async ({ page }) => {
    await page.goto('/');
    const containerMax = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--container-max').trim(),
    );
    expect(containerMax, '--container-max must be 72rem (T-033)').toBe('72rem');
  });
});

test.describe('zero-JS dark fallback', () => {
  test.use({ javaScriptEnabled: false, colorScheme: 'dark' });

  test('declares the same MF-07 tokens as the JS dark theme', async ({ browser, page }) => {
    await page.goto('/');
    expect(
      await page.locator('html').getAttribute('data-theme'),
      'no data-theme attribute may be set without JavaScript',
    ).toBeNull();
    const fallback = await readTokens(page, MF07_TOKENS);

    const jsContext = await browser.newContext({ colorScheme: 'dark' });
    const jsPage = await jsContext.newPage();
    await jsPage.goto(page.url());
    const jsDark = await readTokens(jsPage, MF07_TOKENS);
    await jsContext.close();

    for (const name of MF07_TOKENS) {
      expect.soft(fallback[name].raw, `${name} must be declared in the zero-JS fallback`).not.toBe('');
      expect
        .soft(
          fallback[name].color,
          `${name}: the media-query fallback (${fallback[name].raw}) must match :root[data-theme="dark"] (${jsDark[name].raw})`,
        )
        .toEqual(jsDark[name].color);
    }
  });
});

// ---------------------------------------------------------------------------
// T-033: widened layout and full-bleed section bands
// ---------------------------------------------------------------------------

test.describe('widened layout (T-033)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const route of ROUTES) {
    test(`wraps the hero and the seven sections in a container on ${route.path}`, async ({
      page,
    }) => {
      await page.goto(route.path);
      const hosts = ['main > .hero', ...SECTION_IDS.map((id) => `main > section#${id}`)];
      for (const selector of hosts) {
        const host = page.locator(selector);
        await expect(host, selector).toHaveCount(1);
        const ownClass = await host.evaluate((element) => element.classList.contains('container'));
        const nested = await host.locator('.container').count();
        expect(
          ownClass || nested === 1,
          `${selector} must get or wrap exactly one .container (own class: ${ownClass}, nested: ${nested})`,
        ).toBe(true);
      }
      const widths = await page
        .locator('main .container')
        .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().width));
      expect(widths.length, 'every hero/section container must render').toBeGreaterThanOrEqual(8);
      for (const width of widths) {
        expect(width, `.container width ${width}px at 1280 px`).toBeGreaterThanOrEqual(1100);
      }
    });

    test(`has no horizontal overflow from 320 to 1440 px on ${route.path}`, async ({ page }) => {
      const failures: string[] = [];
      for (const width of [320, 375, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(route.path);
        const sizes = await page.evaluate(() => ({
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
          viewport: document.documentElement.clientWidth,
        }));
        if (sizes.document > sizes.viewport) {
          failures.push(`${width}px: document ${sizes.document}px > viewport ${sizes.viewport}px`);
        }
        if (sizes.body > sizes.viewport) {
          failures.push(`${width}px: body ${sizes.body}px > viewport ${sizes.viewport}px`);
        }
      }
      expect(failures, `horizontal overflow on ${route.path}:\n${failures.join('\n')}`).toEqual(
        [],
      );
    });
  }
});

for (const route of ROUTES) {
  for (const theme of ['light', 'dark'] as const) {
    test.describe(`section bands on ${route.path} in the ${theme} theme`, () => {
      test.use({ colorScheme: theme });

      test('paint opaque, differentiated, alternating backgrounds', async ({ page }) => {
        await page.goto(route.path);
        const tokens = await readTokens(page, ['--color-bg', '--color-surface-alt']);
        const backgrounds = new Map<string, Rgba>();
        for (const id of SECTION_IDS) {
          const selector = `main > section#${id}`;
          const section = page.locator(selector);
          await expect(section, selector).toHaveCount(1);
          const background = await ownBackground(page, selector);
          backgrounds.set(id, background);
          expect
            .soft(background.a, `${selector}: background ${formatRgba(background)} must be opaque`)
            .toBe(1);
          const tinted = TINTED_SECTIONS.includes(id);
          const expected = tinted ? tokens['--color-surface-alt'] : tokens['--color-bg'];
          expect
            .soft(
              background,
              `${selector}: background must be ${tinted ? '--color-surface-alt' : '--color-bg'} (${
                expected.raw
              })`,
            )
            .toEqual(expected.color);
          const classes = ((await section.getAttribute('class')) ?? '').split(/\s+/);
          expect.soft(classes, `${selector} must carry the band class`).toContain('band');
          if (tinted) {
            expect
              .soft(classes, `${selector} must carry the tinted band class`)
              .toContain('band--tint');
          } else {
            expect
              .soft(classes, `${selector} must not carry the tinted band class`)
              .not.toContain('band--tint');
          }
        }
        for (let index = 1; index < SECTION_IDS.length; index++) {
          const previous = backgrounds.get(SECTION_IDS[index - 1]);
          const current = backgrounds.get(SECTION_IDS[index]);
          expect
            .soft(
              current,
              `#${SECTION_IDS[index]} must differ from the adjacent #${SECTION_IDS[index - 1]}`,
            )
            .not.toEqual(previous);
        }
      });
    });
  }
}

// ---------------------------------------------------------------------------
// T-033: experience compression (3 prominent + 10 compact = 13 entries)
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  test.describe(`experience compression on ${route.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.path);
    });

    test('keeps the three newest entries in the timeline', async ({ page }) => {
      const newest = newestFirst(experienceOf(route.lang)).slice(0, 3);
      const rows = page.locator('#experience ol.timeline > li');
      await expect(rows).toHaveCount(3);
      for (let index = 0; index < newest.length; index++) {
        const row = rows.nth(index);
        const entry = newest[index];
        await expect(row.locator('h3'), `${entry.id}: one role heading`).toHaveCount(1);
        await expect(row.locator('.entry-org'), `${entry.id}: organization`).toHaveText(entry.org);
        await expect(row.locator('.entry-period'), `${entry.id}: start`).toContainText(entry.start);
        if (entry.end) {
          await expect(row.locator('.entry-period'), `${entry.id}: end`).toContainText(entry.end);
        } else {
          await expect(row.locator('.entry-period'), `${entry.id}: present`).toContainText(
            dictString(route.lang, 'experience.present'),
          );
        }
        await expect(row.locator('.entry-location'), `${entry.id}: location`).toHaveCount(1);
      }
      await expect(rows.first().locator('h3'), 'the newest role stays "Engineering Manager"').toHaveText(
        'Engineering Manager',
      );
    });

    test('compacts the ten older entries under a subsection title', async ({ page }) => {
      const older = newestFirst(experienceOf(route.lang)).slice(3);
      expect(older, 'the content collection must hold 13 entries').toHaveLength(10);

      const title = page.locator('#experience h3.subsection-title');
      await expect(title).toHaveCount(1);
      await expect(title).toHaveText(dictString(route.lang, 'experience.earlier'));
      await expectDomOrder(page, '#experience ol.timeline', '#experience h3.subsection-title');
      await expectDomOrder(page, '#experience h3.subsection-title', '#experience ul.compact-list');

      const rows = page.locator('#experience ul.compact-list > li.compact-row');
      await expect(rows).toHaveCount(10);
      const texts = (await rows.allInnerTexts()).map((text) => text.replace(/\s+/g, ' ').trim());
      // The compact list continues the newest-first timeline, so rows are
      // matched by position: matching by (org, start) substrings would be
      // ambiguous whenever one entry's end equals another entry's start
      // (two Softtek rows) once end dates are rendered.
      expect(texts, 'one compact row per older entry, newest first').toHaveLength(older.length);
      for (let index = 0; index < older.length; index++) {
        const entry = older[index];
        const text = texts[index];
        expect(text, `${entry.id}: the row must render ${entry.org}`).toContain(entry.org);
        expect(text, `${entry.id}: the row must render ${entry.start}`).toContain(entry.start);
        const remainder = text
          .replace(entry.org, ' ')
          .replace(entry.start, ' ')
          .replace(entry.end ?? '\u0000', ' ');
        expect(
          remainder,
          `${entry.id}: the compact row must also render a role text`,
        ).toMatch(/[A-Za-zÁÉÍÓÚáéíóúÑñ]{3,}/);
      }

      const muted = await rows.first().evaluate((element) => {
        const token = getComputedStyle(document.documentElement)
          .getPropertyValue('--color-text-muted')
          .trim();
        const probe = document.createElement('span');
        probe.style.color = token;
        document.body.append(probe);
        const mutedColor = getComputedStyle(probe).color;
        probe.remove();
        return [element, ...element.querySelectorAll('*')].some(
          (node) => getComputedStyle(node).color === mutedColor,
        );
      });
      expect(muted, 'the compact rows must render their text in the muted color').toBe(true);
    });

    test('renders 13 experience entries in total', async ({ page }) => {
      const timeline = await page.locator('#experience ol.timeline > li').count();
      const compact = await page.locator('#experience .compact-list .compact-row').count();
      expect(timeline + compact, 'experience entries rendered on the page').toBe(13);
    });
  });
}

// ---------------------------------------------------------------------------
// T-033: projects split (3 featured cards + 5 compact rows)
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  test.describe(`projects split on ${route.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.path);
    });

    test('keeps exactly the featured projects as cards', async ({ page }) => {
      const featured = projectsOf(route.lang).filter((project) => project.featured);
      expect(featured, 'three projects are featured in the content collection').toHaveLength(3);
      const cards = page.locator('#projects article.project-card');
      await expect(cards).toHaveCount(3);
      const titles = (await cards.locator('h3').allInnerTexts()).map((title) => title.trim());
      expect(titles.sort()).toEqual(featured.map((project) => project.title).sort());
      for (const card of await cards.all()) {
        await expect(card.locator('p').first(), 'every card keeps its description').not.toBeEmpty();
      }
    });

    test('compacts the five other projects with their links', async ({ page }) => {
      const other = projectsOf(route.lang).filter((project) => !project.featured);
      expect(other, 'five projects are not featured').toHaveLength(5);
      expect(
        other.filter((project) => project.url),
        'four of the five non-featured projects have an approved URL',
      ).toHaveLength(4);

      const title = page.locator('#projects h3.subsection-title');
      await expect(title).toHaveCount(1);
      await expect(title).toHaveText(dictString(route.lang, 'projects.more'));
      await expectDomOrder(page, '#projects h3.subsection-title', '#projects ul.compact-list');

      const rows = page.locator('#projects ul.compact-list > li.compact-row');
      await expect(rows).toHaveCount(5);
      const texts = (await rows.allInnerTexts()).map((text) => text.replace(/\s+/g, ' ').trim());
      for (const project of other) {
        const indexes = texts
          .map((text, index) => (text.includes(project.title) ? index : -1))
          .filter((index) => index >= 0);
        expect(indexes, `${project.id}: exactly one compact row must render ${project.title}`).toHaveLength(1);
        const links = rows.nth(indexes[0]).locator('a[href^="https://"]');
        await expect(
          links,
          `${project.id}: link count (${project.url ? 'has an approved URL' : 'no URL'})`,
        ).toHaveCount(project.url ? 1 : 0);
      }
    });

    test('renders every project title exactly once inside #projects', async ({ page }) => {
      const projects = projectsOf(route.lang);
      expect(projects, 'the collection holds all eight projects').toHaveLength(8);
      const text = (await page.locator('#projects').innerText()).replace(/\s+/g, ' ');
      for (const project of projects) {
        const occurrences = text.split(project.title).length - 1;
        expect(occurrences, `"${project.title}" must appear exactly once inside #projects`).toBe(1);
      }
    });
  });
}

// ---------------------------------------------------------------------------
// T-034: in-page section menu
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  test.describe(`section nav on ${route.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.path);
    });

    test('sits between the header and the hero with seven ordered links', async ({ page }) => {
      const nav = page.locator('nav.section-nav');
      await expect(nav).toHaveCount(1);
      await expect(nav).toHaveAttribute('aria-label', dictString(route.lang, 'sectionNav.label'));
      const links = nav.locator('a');
      await expect(links).toHaveCount(7);
      for (let index = 0; index < SECTION_IDS.length; index++) {
        const id = SECTION_IDS[index];
        await expect(links.nth(index), `link #${index}`).toHaveAttribute('href', `#${id}`);
        await expect(links.nth(index), `label of #${id}`).toHaveText(
          dictString(route.lang, `sections.${id}`),
        );
      }
      await expectDomOrder(page, 'header', 'nav.section-nav');
      await expectDomOrder(page, 'nav.section-nav', '.hero');
    });

    test('every link is keyboard focusable and at least 24x24 px', async ({ page }) => {
      const links = page.locator('nav.section-nav a');
      await expectMinTargetSize(links, 'section nav links');
      const count = await links.count();
      for (let index = 0; index < count; index++) {
        const link = links.nth(index);
        await link.focus();
        expect(
          await link.evaluate((element) => element === document.activeElement),
          `section nav link #${index} must take keyboard focus`,
        ).toBe(true);
      }
    });

    test('clicking a link marks it as the current section', async ({ page }) => {
      const link = page.locator('nav.section-nav a[href="#experience"]');
      await expect(link, 'the #experience nav link must exist').toHaveCount(1);
      await link.click();
      await expect(page).toHaveURL(/#experience$/);
      await expect(page.locator('#experience')).toBeInViewport();
      await expect(link).toHaveAttribute('aria-current', 'true');
      await expect(page.locator('nav.section-nav a[aria-current]')).toHaveCount(1);
    });
  });
}

test.describe('section nav without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const route of ROUTES) {
    test(`renders and navigates without aria-current on ${route.path}`, async ({ page }) => {
      await page.goto(route.path);
      const links = page.locator('nav.section-nav a');
      await expect(links).toHaveCount(7);
      await expect(
        page.locator('nav.section-nav a[aria-current]'),
        'no aria-current may be set without JavaScript',
      ).toHaveCount(0);
      await page.locator('nav.section-nav a[href="#projects"]').click();
      await expect(page).toHaveURL(/#projects$/);
      await expect(page.locator('#projects')).toBeInViewport();
    });
  }
});

// ---------------------------------------------------------------------------
// T-034: floating contact menu
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  test.describe(`contact fab on ${route.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.path);
    });

    test('is a fixed control anchored in a viewport corner', async ({ page }) => {
      const fab = page.locator('div.contact-fab');
      await expect(fab).toHaveCount(1);
      await expect(fab).toHaveCSS('position', 'fixed');
      const box = await fab.boundingBox();
      const viewport = page.viewportSize();
      expect(box, 'the fab must render').not.toBeNull();
      expect(viewport, 'the test needs an explicit viewport').not.toBeNull();
      if (!box || !viewport) return;
      expect(box.x, 'fab left edge').toBeGreaterThanOrEqual(0);
      expect(box.y, 'fab top edge').toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, 'fab right edge').toBeLessThanOrEqual(viewport.width);
      expect(box.y + box.height, 'fab bottom edge').toBeLessThanOrEqual(viewport.height);
      const centerX = box.x + box.width / 2;
      const centerY = box.y + box.height / 2;
      const horizontal = centerX < viewport.width / 3 || centerX > (2 * viewport.width) / 3;
      const vertical = centerY < viewport.height / 3 || centerY > (2 * viewport.height) / 3;
      expect(
        horizontal && vertical,
        `the fab center (${centerX}, ${centerY}) must sit in a viewport corner`,
      ).toBe(true);
    });

    test('summarizes the contact menu with a label in its name', async ({ page }) => {
      const summary = page.locator('div.contact-fab summary');
      await expect(summary).toHaveCount(1);
      const fabLabel = dictString(route.lang, 'contact.fabLabel');
      const fabName = dictString(route.lang, 'contact.fabName');
      await expect(summary, 'visible label').toHaveText(fabLabel);
      await expect(summary, 'accessible name').toHaveAccessibleName(fabName);
      await expect(
        summary,
        `2.5.3: the accessible name must contain the visible "${fabLabel}"`,
      ).toHaveAccessibleName(containsVisibleLabel(fabLabel));
      await expectMinTargetSize(summary, 'contact fab summary');
    });

    test('exposes exactly the two approved profile links', async ({ page }) => {
      const links = page.locator('div.contact-fab .contact-fab__panel a');
      await expect(links).toHaveCount(2);
      const hrefs = await links.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('href')),
      );
      expect(hrefs, 'the fab repeats the #contact destinations in the same order').toEqual([
        LINKEDIN,
        GITHUB,
      ]);
      for (let index = 0; index < 2; index++) {
        await expect(links.nth(index), `link #${index} rel`).toHaveAttribute('rel', /\bme\b/);
      }
    });

    test('starts closed', async ({ page }) => {
      const details = page.locator('div.contact-fab details');
      await expect(details).toHaveCount(1);
      expect(
        await details.evaluate((element) => (element as HTMLDetailsElement).open),
        'the details menu must be closed by default',
      ).toBe(false);
      await expect(page.locator('div.contact-fab .contact-fab__panel')).toBeHidden();
    });

    test('opens inside the viewport without covering the summary', async ({ page }) => {
      const summary = page.locator('div.contact-fab summary');
      const panel = page.locator('div.contact-fab .contact-fab__panel');
      await expect(summary, 'the fab summary must exist').toHaveCount(1);
      for (const width of [320, 375, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(route.path);
        await summary.click();
        await expect(panel, `panel at ${width} px`).toBeVisible();
        const viewport = page.viewportSize();
        expect(viewport, 'the test needs an explicit viewport').not.toBeNull();
        if (!viewport) return;
        const summaryBox = await summary.boundingBox();
        const panelBox = await panel.boundingBox();
        expect(summaryBox, `summary box at ${width} px`).not.toBeNull();
        expect(panelBox, `panel box at ${width} px`).not.toBeNull();
        if (!summaryBox || !panelBox) continue;
        for (const [label, box] of [
          ['summary', summaryBox],
          ['panel', panelBox],
        ] as const) {
          expect(box.x, `${label} left edge at ${width} px`).toBeGreaterThanOrEqual(0);
          expect(box.y, `${label} top edge at ${width} px`).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width, `${label} right edge at ${width} px`).toBeLessThanOrEqual(
            viewport.width,
          );
          expect(box.y + box.height, `${label} bottom edge at ${width} px`).toBeLessThanOrEqual(
            viewport.height,
          );
        }
        expect(
          boxesOverlap(panelBox, summaryBox),
          `the open panel must not cover the summary at ${width} px`,
        ).toBe(false);
        await expectNoHorizontalOverflow(page);
      }
    });

    test('closes on Escape while open', async ({ page }) => {
      const summary = page.locator('div.contact-fab summary');
      const panel = page.locator('div.contact-fab .contact-fab__panel');
      await expect(summary, 'the fab summary must exist').toHaveCount(1);
      await summary.click();
      await expect(panel).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(panel, 'Escape must close the open menu').toBeHidden();
    });
  });
}

test.describe('contact fab without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const route of ROUTES) {
    test(`toggles natively on ${route.path}`, async ({ page }) => {
      await page.goto(route.path);
      const summary = page.locator('div.contact-fab summary');
      const panel = page.locator('div.contact-fab .contact-fab__panel');
      await expect(summary, 'the fab summary must exist').toHaveCount(1);
      await expect(panel).toBeHidden();
      await summary.click();
      await expect(panel).toBeVisible();
      await summary.click();
      await expect(panel).toBeHidden();
    });
  }
});

for (const notFoundPath of NOT_FOUND_PATHS) {
  test(`no section nav and no contact fab on ${notFoundPath}`, async ({ page }) => {
    await page.goto(notFoundPath);
    await expect(page.locator('nav.section-nav'), 'in-page menu').toHaveCount(0);
    await expect(page.locator('.contact-fab'), 'floating contact menu').toHaveCount(0);
  });
}

// ---------------------------------------------------------------------------
// T-035: new sections (skills, methodology, hobbies) and their diagrams
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  test.describe(`sections on ${route.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.path);
    });

    test('renders the seven sections in order with one h2 each', async ({ page }) => {
      await expect(page.locator('h1')).toHaveCount(1);
      const ids = await page
        .locator('main > section')
        .evaluateAll((nodes) => nodes.map((node) => node.id));
      expect(ids, 'section order').toEqual([...SECTION_IDS]);
      for (const id of SECTION_IDS) {
        await expect(page.locator(`section#${id} h2`), `#${id} must have exactly one h2`).toHaveCount(1);
      }
    });

    for (const area of ['skills', 'methodology'] as const) {
      test(`renders the ${area} clusters from the content collection`, async ({ page }) => {
        const clusters = skillsOf(route.lang).filter((cluster) => cluster.area === area);
        expect(
          clusters.length,
          `src/content/skills.${route.lang}.json must hold ${area} clusters`,
        ).toBeGreaterThan(0);
        const rendered = page.locator(`#${area} ul.cluster-list > li.cluster`);
        await expect(rendered).toHaveCount(clusters.length);
        const titles = (await rendered.locator('h3.cluster-title').allInnerTexts()).map((title) =>
          title.trim(),
        );
        for (const cluster of clusters) {
          const matches = titles.filter((title) => title === cluster.title);
          expect(matches, `cluster "${cluster.title}" must render exactly once`).toHaveLength(1);
          const index = titles.indexOf(cluster.title);
          const items = await rendered.nth(index).locator('ul.cluster-items > li').allInnerTexts();
          expect(items.map((item) => item.trim()).sort(), `items of "${cluster.title}"`).toEqual(
            [...cluster.items].sort(),
          );
        }
      });

      test(`draws exactly one decorative diagram in #${area}`, async ({ page }) => {
        const svg = page.locator(`#${area} svg.diagram`);
        await expect(svg, `#${area} must contain exactly one svg.diagram`).toHaveCount(1);
        await expect(svg).toHaveAttribute('aria-hidden', 'true');
        await expect(page.locator(`#${area} svg text`), 'no text inside the diagram').toHaveCount(
          0,
        );
        expect(
          await svg.evaluate((element) => getComputedStyle(element).maxWidth),
          'the diagram scales with max-width: 100%',
        ).toBe('100%');

        const usage = await svg.evaluate((element) => {
          const canvas = document.createElement('canvas');
          canvas.width = 1;
          canvas.height = 1;
          const context = canvas.getContext('2d');
          if (!context) throw new Error('the 2d canvas is unavailable');
          const toRgba = (css: string) => {
            context.clearRect(0, 0, 1, 1);
            context.fillStyle = 'rgba(0, 0, 0, 0)';
            context.fillStyle = css;
            context.fillRect(0, 0, 1, 1);
            const data = context.getImageData(0, 0, 1, 1).data;
            return `${data[0]},${data[1]},${data[2]},${data[3]}`;
          };
          const root = getComputedStyle(document.documentElement);
          const tokenColors = [
            '--color-bg',
            '--color-surface',
            '--color-text',
            '--color-text-muted',
            '--color-accent',
            '--color-accent-2',
            '--color-accent-3',
            '--color-accent-soft',
            '--color-border',
          ]
            .map((name) => root.getPropertyValue(name).trim())
            .filter(Boolean)
            .map(toRgba);
          const shapeColors = [element, ...element.querySelectorAll('*')]
            .flatMap((node) => {
              const style = getComputedStyle(node);
              return [style.fill, style.stroke];
            })
            .filter((color) => color && color !== 'none')
            .map(toRgba);
          return {
            declared: tokenColors.length,
            shapes: shapeColors.length,
            paletteHits: shapeColors.filter((color) => tokenColors.includes(color)).length,
          };
        });
        expect(usage.declared, 'the palette tokens must be declared').toBeGreaterThan(0);
        expect(
          usage.paletteHits,
          `the diagram colors must come from the palette tokens (${usage.shapes} shape colors measured)`,
        ).toBeGreaterThan(0);

        await page.setViewportSize({ width: 320, height: 800 });
        const width = await svg.evaluate((element) => element.getBoundingClientRect().width);
        expect(width, `the diagram must fit the 320 px viewport (rendered ${width}px)`).toBeLessThanOrEqual(
          320,
        );
      });
    }

    test('covers exactly the approved twenty competences', async ({ page }) => {
      const labels = await page
        .locator('#skills .cluster-items > li, #methodology .cluster-items > li')
        .allInnerTexts();
      expect(
        labels.map((label) => label.trim()).sort(),
        'the union of every cluster item must be the owner-approved list, verbatim',
      ).toEqual([...APPROVED_COMPETENCES].sort());
    });

    test('renders the hobbies body and moves the football fact out of about', async ({ page }) => {
      await expect(page.locator('#hobbies h2')).toHaveText(
        dictString(route.lang, 'sections.hobbies'),
      );
      expect(
        await page.locator('#hobbies p').count(),
        '#hobbies must render at least one paragraph',
      ).toBeGreaterThan(0);
      const text = (await page.locator('#hobbies').innerText()).replace(/\s+/g, ' ');
      expect(text, 'the hobbies copy keeps the UEFA B coaching credential').toMatch(/UEFA\s*B/i);
      expect(text, 'the hobbies copy mentions football').toMatch(/f[úu]tbol|football/i);
      expect(
        text,
        'the hobbies copy mentions the youth coaching activity',
      ).toMatch(/base|youth|juvenil|coach|entren|adestrad/i);
      for (const line of hobbiesLines(route.lang)) {
        expect(
          text,
          `#hobbies must render the collection line "${line}"`,
        ).toContain(line);
      }
      const about = await page.locator('#about').innerText();
      expect(
        about,
        'the football sentence must move out of the about body (languages only)',
      ).not.toMatch(/UEFA\s*B|football|f[úu]tbol/i);
    });
  });
}

// ---------------------------------------------------------------------------
// T-036: copy refinements
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  test.describe(`copy on ${route.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.path);
    });

    test('the hero tagline mentions SW & AI and drops .NET', async ({ page }) => {
      const tagline = (await page.locator('.hero p').first().innerText()).replace(/\s+/g, ' ');
      expect(tagline, `tagline on ${route.path}`).toContain('SW & AI');
      expect(tagline, `tagline on ${route.path} must not mention .NET`).not.toContain('.NET');
    });

    test('drops the Azure IoT bootcamp from the copy', async ({ page }) => {
      const text = await page.locator('body').innerText();
      expect(text.toLowerCase(), `no "Azure IoT" on ${route.path}`).not.toContain('azure iot');
    });

    test('keeps the Universidade da Coruña education', async ({ page }) => {
      await expect(page.locator('#about')).toContainText('Universidade da Coruña');
    });
  });
}

for (const route of ROUTES.filter((candidate) => candidate.lang !== 'en')) {
  test(`the ${route.lang} header keeps "Engineering Manager" untranslated`, async ({ page }) => {
    await page.goto(route.path);
    await expect(page.locator('.identity-role')).toHaveText('Engineering Manager');
    await expect(page, 'the localized title keeps "Engineering Manager"').toHaveTitle(
      /Engineering Manager/,
    );
    const rendered = `${await page.title()}\n${await page.locator('body').innerText()}`;
    expect(rendered, 'the Spanish role title must disappear').not.toContain(
      'Responsable de Ingenier',
    );
    expect(rendered, 'the Galician role title must disappear').not.toContain(
      'Responsable de Enxeñar',
    );
  });
}

test('the English header role is unchanged', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.identity-role')).toHaveText('SW & AI Engineering Manager');
});
