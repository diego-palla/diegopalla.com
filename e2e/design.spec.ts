import { expect, test, type Locator, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { en } from '../src/i18n/en';
import { es } from '../src/i18n/es';
import { gl } from '../src/i18n/gl';
import {
  AA_NORMAL_TEXT,
  contrastRatio,
  effectiveBackground,
  formatRgba,
  relativeLuminance,
  type Rgba,
} from './contrast';
import { ROUTES } from './routes';

/**
 * MF-03 acceptance scenarios (T-014, T-015, T-016): theme behavior (FR-08),
 * WCAG 2.2 AA contrast subset (NFR-01), profile photo (FR-09) and the
 * responsive/target-size checks. Full axe and Lighthouse are MF-04 gates.
 *
 * The DOM contract these tests pin is the one agreed for the redesign:
 * `data-theme` on `<html>`, a `[data-theme-toggle]` button in the header,
 * CSS custom-property tokens with opaque surfaces, an `img.profile-photo`
 * in the hero and `localStorage["theme"]` persistence.
 */

const DICTIONARIES = { en, es, gl } as const;
type Lang = keyof typeof DICTIONARIES;

/**
 * Reads a nested dictionary key. The MF-03 copy (`theme.*`, `hero.photoAlt`)
 * does not exist yet, so a missing key fails the test with an actionable
 * message instead of comparing against `undefined`.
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
 * the WCAG 2.5.3 (Label in Name) criterion, measured the way axe's
 * `label-content-name-mismatch` rule measures it.
 */
function containsVisibleLabel(visible: string): RegExp {
  return new RegExp(escapeRegExp(visible), 'i');
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(repoRoot, 'dist');

function walkFiles(directory: string): string[] {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walkFiles(fullPath) : [fullPath];
  });
}

interface ColorSample {
  /** Computed text color. */
  text: Rgba;
  /** Background layers from the element upwards, topmost first. */
  layers: Rgba[];
  rawText: string;
  rawLayers: string[];
}

/**
 * Resolves the computed text color and the ancestor background stack of the
 * first element matching `selector`. CSS colors are normalized to sRGB bytes
 * through a 1×1 canvas, so any color syntax the browser accepts (hex, rgb,
 * oklch…) yields exact channels for the contrast math.
 */
async function sampleColors(page: Page, selector: string): Promise<ColorSample> {
  return page.evaluate((sel): ColorSample => {
    const element = document.querySelector(sel);
    if (!element) throw new Error(`no element matches "${sel}"`);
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
    const rawText = getComputedStyle(element).color;
    const rawLayers: string[] = [];
    const layers: Rgba[] = [];
    let node: Element | null = element;
    while (node) {
      const raw = getComputedStyle(node).backgroundColor;
      const color = toRgba(raw);
      if (color.a > 0) {
        rawLayers.push(raw);
        layers.push(color);
        if (color.a >= 1) break;
      }
      node = node.parentElement;
    }
    return { text: toRgba(rawText), layers, rawText, rawLayers };
  }, selector);
}

/** Effective opaque background of an element, or null when no surface paints one. */
async function backgroundColor(page: Page, selector: string): Promise<Rgba | null> {
  const sample = await sampleColors(page, selector);
  try {
    return effectiveBackground(sample.layers);
  } catch {
    return null;
  }
}

/** Asserts that `selector` resolves and its text reaches 4.5:1 against its background. */
async function expectContrast(page: Page, label: string, selector: string): Promise<void> {
  let sample: ColorSample;
  try {
    sample = await sampleColors(page, selector);
  } catch (error) {
    expect.soft(null, `${label} (${selector}): ${(error as Error).message}`).not.toBeNull();
    return;
  }
  let background: Rgba;
  try {
    background = effectiveBackground(sample.layers);
  } catch (error) {
    expect
      .soft(
        null,
        `${label} (${selector}): ${(error as Error).message} [text ${sample.rawText}, backgrounds ${
          sample.rawLayers.join(' over ') || 'none'
        }]`,
      )
      .not.toBeNull();
    return;
  }
  const ratio = contrastRatio(sample.text, background);
  expect
    .soft(
      ratio,
      `${label} (${selector}): contrast ${ratio.toFixed(2)}:1 (text ${formatRgba(
        sample.text,
      )} on ${formatRgba(background)}) must be >= ${AA_NORMAL_TEXT}:1`,
    )
    .toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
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
  expect(widths.body, `body scrollWidth ${widths.body}px > viewport ${widths.viewport}px`).toBeLessThanOrEqual(
    widths.viewport,
  );
}

async function storedTheme(page: Page): Promise<string | null> {
  return page.evaluate(() => localStorage.getItem('theme'));
}

type ThemeProbeWindow = Window & { themeAtDomContentLoaded?: string | null };

// ---------------------------------------------------------------------------
// FR-08 / NFR-03: theme behavior
// ---------------------------------------------------------------------------

test.describe('theme behavior (FR-08)', () => {
  for (const scheme of ['light', 'dark'] as const) {
    test.describe(`initial theme follows prefers-color-scheme: ${scheme}`, () => {
      test.use({ colorScheme: scheme });

      test('applies data-theme before DOMContentLoaded on /', async ({ page }) => {
        await page.addInitScript(() => {
          document.addEventListener('DOMContentLoaded', () => {
            (window as ThemeProbeWindow).themeAtDomContentLoaded =
              document.documentElement.getAttribute('data-theme');
          });
        });
        await page.goto('/');
        await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
        const atDomContentLoaded = await page.evaluate(
          () => (window as ThemeProbeWindow).themeAtDomContentLoaded,
        );
        expect(
          atDomContentLoaded,
          'the inline no-flash script must set data-theme by DOMContentLoaded',
        ).toBe(scheme);
      });
    });
  }

  test.describe('toggle', () => {
    test.use({ colorScheme: 'light' });

    test('flips theme, aria-pressed and label, and persists the choice', async ({ page }) => {
      await page.goto('/');
      const html = page.locator('html');
      const toggle = page.locator('header [data-theme-toggle]');

      await expect(toggle, 'the header must contain exactly one theme toggle').toHaveCount(1);
      await expect(toggle).toHaveAttribute('type', 'button');

      await expect(html).toHaveAttribute('data-theme', 'light');
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      const darkVisible = dictString('en', 'theme.dark');
      await expect(toggle).toHaveText(darkVisible);
      await expect(toggle, 'light active: accessible name').toHaveAccessibleName(
        dictString('en', 'theme.toggleLabelDark'),
      );
      await expect(
        toggle,
        `2.5.3: the accessible name must contain the visible "${darkVisible}"`,
      ).toHaveAccessibleName(containsVisibleLabel(darkVisible));
      const lightBackground = await backgroundColor(page, 'body');
      expect(lightBackground, 'the light theme must paint an opaque body background').not.toBeNull();

      await toggle.click();

      await expect(html).toHaveAttribute('data-theme', 'dark');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      const lightVisible = dictString('en', 'theme.light');
      await expect(toggle).toHaveText(lightVisible);
      await expect(toggle, 'dark active: accessible name').toHaveAccessibleName(
        dictString('en', 'theme.toggleLabelLight'),
      );
      await expect(
        toggle,
        `2.5.3: the accessible name must contain the visible "${lightVisible}"`,
      ).toHaveAccessibleName(containsVisibleLabel(lightVisible));
      const darkBackground = await backgroundColor(page, 'body');
      expect(darkBackground, 'the dark theme must paint an opaque body background').not.toBeNull();
      expect(darkBackground, 'the background color must change with the theme').not.toEqual(
        lightBackground,
      );
      expect(await storedTheme(page), 'the choice must persist in localStorage["theme"]').toBe(
        'dark',
      );

      await page.reload();
      await expect(html).toHaveAttribute('data-theme', 'dark');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await expect(toggle).toHaveText(lightVisible);
      await expect(toggle, 'stored dark after reload: accessible name').toHaveAccessibleName(
        dictString('en', 'theme.toggleLabelLight'),
      );

      // A stored choice wins over the media query.
      await page.emulateMedia({ colorScheme: 'light' });
      await page.reload();
      await expect(html).toHaveAttribute('data-theme', 'dark');

      await toggle.click();
      await expect(html).toHaveAttribute('data-theme', 'light');
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      await expect(toggle).toHaveText(darkVisible);
      await expect(toggle, 'back to light: accessible name').toHaveAccessibleName(
        dictString('en', 'theme.toggleLabelDark'),
      );
      expect(await storedTheme(page)).toBe('light');
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('follows prefers-color-scheme in CSS only, with no data-theme', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto('/');
      expect(
        await page.locator('html').getAttribute('data-theme'),
        'no data-theme attribute may be set without JavaScript',
      ).toBeNull();
      // Zero-JS baseline (NFR-03): the content still renders.
      for (const id of ['about', 'experience', 'projects', 'contact']) {
        await expect(page.locator(`section#${id}`)).toBeVisible();
      }
      const lightBackground = await backgroundColor(page, 'body');
      expect(lightBackground, 'the light scheme must paint an opaque body background').not.toBeNull();

      await page.emulateMedia({ colorScheme: 'dark' });
      await page.reload();
      expect(
        await page.locator('html').getAttribute('data-theme'),
        'no data-theme attribute may be set without JavaScript',
      ).toBeNull();
      const darkBackground = await backgroundColor(page, 'body');
      expect(darkBackground, 'the dark scheme must paint an opaque body background').not.toBeNull();

      expect(
        darkBackground,
        'prefers-color-scheme: dark must recolor the page without JavaScript',
      ).not.toEqual(lightBackground);
      if (lightBackground && darkBackground) {
        expect(
          relativeLuminance(darkBackground),
          `the dark scheme background ${formatRgba(darkBackground)} must be darker than ${formatRgba(
            lightBackground,
          )}`,
        ).toBeLessThan(relativeLuminance(lightBackground));
      }
    });
  });

  test('localizes the toggle label per language', async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route.path);
      await expect(
        page.locator('header [data-theme-toggle]'),
        `toggle accessible name on ${route.path}`,
      ).toHaveAccessibleName(dictString(route.lang, 'theme.toggleLabelDark'));
    }
    const stateLabels = [
      { labelKey: 'theme.toggleLabelDark', visibleKey: 'theme.dark' },
      { labelKey: 'theme.toggleLabelLight', visibleKey: 'theme.light' },
    ] as const;
    for (const { labelKey, visibleKey } of stateLabels) {
      const labels = ROUTES.map((route) => dictString(route.lang, labelKey));
      expect(
        new Set(labels).size,
        `${labelKey} must differ per language: ${JSON.stringify(labels)}`,
      ).toBe(3);
      for (const route of ROUTES) {
        const label = dictString(route.lang, labelKey);
        const visible = dictString(route.lang, visibleKey);
        expect(
          label.toLowerCase(),
          `2.5.3: ${route.lang} "${label}" must contain the visible "${visible}"`,
        ).toContain(visible.toLowerCase());
      }
    }
  });
});

// ---------------------------------------------------------------------------
// FR-09: profile photo
// ---------------------------------------------------------------------------

test.describe('profile photo (FR-09)', () => {
  for (const route of ROUTES) {
    test(`renders the localized lazy photo on ${route.path}`, async ({ page }) => {
      await page.goto(route.path);
      const photo = page.locator('.hero img.profile-photo');
      await expect(photo, 'the hero must contain one img.profile-photo').toHaveCount(1);
      await expect(photo).toBeVisible();
      await expect(photo).toHaveAttribute('alt', dictString(route.lang, 'hero.photoAlt'));
      await expect(photo).toHaveAttribute('loading', 'lazy');
      const width = await photo.getAttribute('width');
      const height = await photo.getAttribute('height');
      expect(width, 'the image must declare width to avoid layout shift').toMatch(/^\d+$/);
      expect(height, 'the image must declare height to avoid layout shift').toMatch(/^\d+$/);
      expect(Number(width)).toBeGreaterThan(0);
      expect(Number(height)).toBeGreaterThan(0);
      const naturalWidth = await photo.evaluate((image) => (image as HTMLImageElement).naturalWidth);
      expect(naturalWidth, 'the image source must actually load').toBeGreaterThan(0);
    });
  }

  test('the alt texts differ per language', async ({ page }) => {
    const alts: string[] = [];
    for (const route of ROUTES) {
      await page.goto(route.path);
      const alt = await page.locator('.hero img.profile-photo').getAttribute('alt');
      expect.soft(alt, `alt on ${route.path}`).toBe(dictString(route.lang, 'hero.photoAlt'));
      alts.push(alt ?? '');
    }
    expect(new Set(alts).size, `the photo alts must differ per language: ${JSON.stringify(alts)}`).toBe(3);
  });

  test('the emitted profile image is at most 100 KB', () => {
    const assets = walkFiles(distDir).filter((file) =>
      path.basename(file).startsWith('diego-palla-profile'),
    );
    expect(
      assets,
      `no diego-palla-profile* asset emitted under ${distDir} (pattern **/diego-palla-profile*)`,
    ).not.toHaveLength(0);
    for (const asset of assets) {
      const bytes = fs.statSync(asset).size;
      expect(
        bytes,
        `${path.relative(distDir, asset)} is ${bytes} bytes (limit ${100 * 1024})`,
      ).toBeLessThanOrEqual(100 * 1024);
    }
  });
});

// ---------------------------------------------------------------------------
// NFR-01: AA contrast in both themes (the MF-03 subset of A11Y-01)
// ---------------------------------------------------------------------------

const CONTRAST_TARGETS: { label: string; selector: string; prepare?: (page: Page) => Promise<void> }[] = [
  { label: 'body text', selector: 'body' },
  { label: 'hero h1', selector: '.hero h1' },
  { label: 'hero tagline', selector: '.hero p' },
  { label: 'about paragraph', selector: '#about p' },
  { label: 'section h2', selector: '#experience h2' },
  { label: 'timeline entry h3', selector: '.timeline h3' },
  { label: 'timeline organization', selector: '.entry-org' },
  { label: 'timeline period (muted)', selector: '.entry-period' },
  { label: 'timeline location (muted)', selector: '.entry-location' },
  { label: 'project card h3', selector: '.project-card h3' },
  { label: 'project link', selector: '.project-link a' },
  { label: 'contact link', selector: '#contact a' },
  { label: 'language switcher link', selector: 'nav.language-switcher a' },
  {
    label: 'language switcher current link',
    selector: 'nav.language-switcher a[aria-current="page"]',
  },
  { label: 'header identity link', selector: '.identity-link' },
  { label: 'header role (muted)', selector: '.identity-role' },
  { label: 'footer text', selector: 'footer p' },
  { label: 'footer link', selector: 'footer a' },
  { label: 'theme toggle', selector: '[data-theme-toggle]' },
  // MF-07 additions: the new palette, menu, compact lists and sections.
  { label: 'skills cluster title', selector: '#skills .cluster-title' },
  { label: 'skills cluster item', selector: '#skills .cluster-items li' },
  { label: 'experience compact row', selector: '#experience .compact-row' },
  { label: 'projects compact row', selector: '#projects .compact-row' },
  { label: 'section nav link', selector: 'nav.section-nav a' },
  {
    label: 'section nav current link',
    selector: 'nav.section-nav a[aria-current="true"]',
    // aria-current only exists once the script has tracked a section: click
    // the #experience link so the state is deterministic instead of
    // depending on the initial scroll position.
    prepare: async (page) => {
      const link = page.locator('nav.section-nav a[href="#experience"]');
      await expect(link, 'the #experience nav link must exist').toHaveCount(1);
      await link.click();
      await expect(
        page.locator('nav.section-nav a[href="#experience"]'),
        'the clicked nav link must become aria-current',
      ).toHaveAttribute('aria-current', 'true');
    },
  },
  { label: 'contact fab summary', selector: 'div.contact-fab summary' },
  { label: 'contact fab panel link', selector: 'div.contact-fab .contact-fab__panel a' },
  { label: 'hobbies paragraph (tinted band)', selector: '#hobbies p' },
  { label: 'experience subsection title', selector: '#experience .subsection-title' },
  { label: 'projects subsection title', selector: '#projects .subsection-title' },
];

for (const route of ROUTES) {
  for (const theme of ['light', 'dark'] as const) {
    test.describe(`AA contrast on ${route.path} in the ${theme} theme`, () => {
      test.use({ colorScheme: theme });

      test('every representative text element meets 4.5:1', async ({ page }) => {
        await page.goto(route.path);
        const activeTheme = await page.locator('html').getAttribute('data-theme');
        expect
          .soft(
            activeTheme,
            `the ${theme} theme must be active before the contrast is meaningful (data-theme)`,
          )
          .toBe(theme);
        for (const target of CONTRAST_TARGETS) {
          if (target.prepare) {
            try {
              await target.prepare(page);
            } catch (error) {
              expect
                .soft(null, `${target.label}: could not prepare the target: ${(error as Error).message}`)
                .not.toBeNull();
              continue;
            }
          }
          await expectContrast(page, target.label, target.selector);
        }
      });
    });
  }
}

// ---------------------------------------------------------------------------
// NFR-01 subset: responsive layout, 200 % zoom and 24×24 targets
// ---------------------------------------------------------------------------

test.describe('responsive layout (NFR-01 subset)', () => {
  test.describe('375 px phone viewport', () => {
    test.use({ viewport: { width: 375, height: 800 } });

    for (const route of ROUTES) {
      test(`no horizontal overflow and sections visible on ${route.path}`, async ({ page }) => {
        await page.goto(route.path);
        await expectNoHorizontalOverflow(page);
        for (const id of ['about', 'experience', 'projects', 'contact']) {
          await expect(page.locator(`section#${id}`), `section#${id} at 375 px`).toBeVisible();
        }
        await expect(page.locator('#projects article.project-card').first()).toBeVisible();
      });

      test(`interactive targets are at least 24x24 px on ${route.path}`, async ({ page }) => {
        await page.goto(route.path);
        await expectMinTargetSize(page.locator('nav.language-switcher a'), 'language switcher links');
        await expectMinTargetSize(page.locator('[data-theme-toggle]'), 'theme toggle');
      });
    }
  });

  test.describe('200 % zoom simulation (640 px viewport, deviceScaleFactor 2)', () => {
    test.use({ viewport: { width: 640, height: 800 }, deviceScaleFactor: 2 });

    for (const route of ROUTES) {
      test(`no horizontal overflow on ${route.path}`, async ({ page }) => {
        await page.goto(route.path);
        await expectNoHorizontalOverflow(page);
      });
    }
  });
});
