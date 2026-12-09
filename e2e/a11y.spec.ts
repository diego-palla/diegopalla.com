import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import {
  AA_NORMAL_TEXT,
  contrastRatio,
  effectiveBackground,
  formatRgba,
  type Rgba,
} from './contrast';
import { ROUTES } from './routes';

/**
 * MF-04 acceptance scenarios (T-019, gate A11Y-01).
 *
 * 1. axe on the three landing routes: zero violations with impact "serious"
 *    or "critical" (docs/06-test-plan.md §2, NFR-01). Every violation of any
 *    impact is logged so the Implementer receives the full list.
 * 2. The machine-checkable subset of the "forward-looking a11y notes"
 *    recorded in docs/progress.md pending point 15:
 *    - every interactive control renders at least 24x24 CSS px (WCAG 2.2 AA,
 *      2.5.8);
 *    - the focus indicator and the meaningful component borders reach 3:1
 *      (WCAG 2.2 AA, 1.4.11 non-text contrast) in both themes;
 *    - link and toggle text keeps 4.5:1 in the `:hover` and `:focus` states
 *      (1.4.3) in both themes, and the focused control is never obscured
 *      (2.4.11).
 *
 * Not machine-verifiable here (manual review, reported to the orchestrator):
 * `:visited` contrast (browsers intentionally hide visited styles), 2.4.13
 * focus appearance (AAA), true browser zoom (the MF-03 640 px @2x simulation
 * stays the closest automated proxy), screen-reader announcements and
 * paint-timing flash.
 */

/** Minimum contrast for non-text content (WCAG 2.2 AA, 1.4.11). */
const MIN_NON_TEXT_CONTRAST = 3;

/** Every interactive control of the landing pages. */
const CONTROLS = 'a[href], button, [tabindex]:not([tabindex="-1"])';

/** Controls whose hover/focus state can change the rendered colors. */
const HOVER_TARGETS = [
  { label: 'language switcher link', selector: 'nav.language-switcher a:not([aria-current])' },
  { label: 'header identity link', selector: '.identity-link' },
  { label: 'project link', selector: '.project-link a' },
  { label: 'contact link', selector: '#contact a' },
  { label: 'footer link', selector: 'footer a' },
  { label: 'theme toggle', selector: '[data-theme-toggle]' },
  // MF-07 additions: the in-page menu and the floating contact summary. The
  // fab panel links are skipped on purpose: the panel is closed by default,
  // so a hover probe would need an interaction this helper does not model.
  { label: 'section nav link', selector: 'nav.section-nav a' },
  { label: 'contact fab summary', selector: 'div.contact-fab summary' },
] as const;

/**
 * Borders that communicate a component boundary (1.4.11). The hairline
 * `--color-border` separators are documented as decorative in tokens.css and
 * are intentionally excluded.
 */
const MEANINGFUL_BORDERS = [
  { label: 'theme toggle border', selector: '[data-theme-toggle]' },
  { label: 'featured project card border', selector: '.project-card--featured' },
] as const;

/** Computed colors of an element plus the background stacks around it. */
interface ColorProbe {
  /** Computed text color. */
  text: Rgba;
  /** Computed top border color. */
  borderColor: Rgba;
  /** Computed top border width in px. */
  borderWidth: number;
  /** Background layers of the element itself, topmost first. */
  ownLayers: Rgba[];
  /** Background layers behind the element (its parent chain), topmost first. */
  parentLayers: Rgba[];
  rawText: string;
  rawBorder: string;
}

/** A focused element: colors plus the focus-indicator and visibility state. */
interface FocusProbe extends ColorProbe {
  tag: string;
  textContent: string;
  outlineColor: Rgba;
  outlineStyle: string;
  outlineWidth: number;
  /** True when the element's box intersects the viewport (2.4.11). */
  inViewport: boolean;
}

/**
 * Reads the computed colors of the first element matching `selector`. CSS
 * colors are normalized to sRGB bytes through a 1x1 canvas, so any color
 * syntax the browser accepts (hex, rgb, oklch...) yields exact channels for
 * the contrast math of `./contrast`.
 */
async function probeColors(page: Page, selector: string, hover = false): Promise<ColorProbe> {
  const matches = page.locator(selector);
  expect(
    await matches.count(),
    `selector "${selector}" must match at least one element`,
  ).toBeGreaterThan(0);
  const target = matches.first();
  if (hover) await target.hover();
  return target.evaluate((element): ColorProbe => {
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
    const layersOf = (start: Element | null) => {
      const layers: Rgba[] = [];
      let node: Element | null = start;
      while (node) {
        const color = toRgba(getComputedStyle(node).backgroundColor);
        if (color.a > 0) {
          layers.push(color);
          if (color.a >= 1) break;
        }
        node = node.parentElement;
      }
      return layers;
    };
    const style = getComputedStyle(element);
    return {
      text: toRgba(style.color),
      borderColor: toRgba(style.borderTopColor),
      borderWidth: parseFloat(style.borderTopWidth) || 0,
      ownLayers: layersOf(element),
      parentLayers: layersOf(element.parentElement),
      rawText: style.color,
      rawBorder: style.borderTopColor,
    };
  });
}

/** Reads the colors and focus-indicator state of the currently focused element. */
async function probeFocused(page: Page): Promise<FocusProbe> {
  return page.evaluate((): FocusProbe => {
    const element = document.activeElement as HTMLElement | null;
    if (!element) throw new Error('there is no active element');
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
    const layersOf = (start: Element | null) => {
      const layers: Rgba[] = [];
      let node: Element | null = start;
      while (node) {
        const color = toRgba(getComputedStyle(node).backgroundColor);
        if (color.a > 0) {
          layers.push(color);
          if (color.a >= 1) break;
        }
        node = node.parentElement;
      }
      return layers;
    };
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      tag: element.tagName.toLowerCase(),
      textContent: (element.textContent ?? '').trim().slice(0, 40),
      text: toRgba(style.color),
      borderColor: toRgba(style.borderTopColor),
      borderWidth: parseFloat(style.borderTopWidth) || 0,
      outlineColor: toRgba(style.outlineColor),
      outlineStyle: style.outlineStyle,
      outlineWidth: parseFloat(style.outlineWidth) || 0,
      ownLayers: layersOf(element),
      parentLayers: layersOf(element.parentElement),
      rawText: style.color,
      rawBorder: style.borderTopColor,
      inViewport:
        rect.bottom > 0 &&
        rect.top < window.innerHeight &&
        rect.right > 0 &&
        rect.left < window.innerWidth,
    };
  });
}

/**
 * Asserts `foreground` reaches `minimum` contrast against the effective
 * background resolved from `layers`. A soft assertion so one probe does not
 * hide the remaining findings of the same test.
 */
function expectContrast(
  foreground: Rgba,
  layers: Rgba[],
  minimum: number,
  message: string,
): void {
  let background: Rgba;
  try {
    background = effectiveBackground(layers);
  } catch (error) {
    expect.soft(null, `${message}: ${(error as Error).message}`).not.toBeNull();
    return;
  }
  const ratio = contrastRatio(foreground, background);
  expect
    .soft(
      ratio,
      `${message}: ${ratio.toFixed(2)}:1 (${formatRgba(foreground)} on ${formatRgba(
        background,
      )}, minimum ${minimum}:1)`,
    )
    .toBeGreaterThanOrEqual(minimum);
}

// ---------------------------------------------------------------------------
// A11Y-01: axe on the three landing routes
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  test(`axe reports no serious or critical violation on ${route.path}`, async ({
    page,
  }, testInfo) => {
    await page.goto(route.path);
    const results = await new AxeBuilder({ page }).analyze();

    const describe = (violation: (typeof results.violations)[number]) =>
      `${violation.id} [${violation.impact ?? 'none'}] x${violation.nodes.length}: ${violation.nodes
        .map((node) => node.target.join(' '))
        .join(' | ')}`;

    testInfo.annotations.push({
      type: 'axe-violations',
      description: results.violations.map(describe).join(' || ') || 'none',
    });
    testInfo.annotations.push({
      type: 'axe-incomplete',
      description: `${results.incomplete.length} rule(s) need review: ${
        results.incomplete.map((item) => item.id).join(', ') || 'none'
      }`,
    });
    // Always printed (even when zero) so the MF report carries the full
    // finding list: rule id, impact and affected selectors per route.
    console.log(
      `axe ${route.path}: ${results.violations.length} violation(s)${
        results.violations.length
          ? `\n${results.violations.map((violation) => `  ${describe(violation)}`).join('\n')}`
          : ''
      }\nincomplete: ${
        results.incomplete.map((item) => `${item.id} x${item.nodes.length}`).join(', ') || 'none'
      }`,
    );

    const blocking = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    expect(blocking.map(describe), `serious/critical axe violations on ${route.path}`).toEqual([]);
  });
}

// ---------------------------------------------------------------------------
// Pending point 15 (1): every interactive control is at least 24x24 px
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  test(`every interactive control is at least 24x24 px on ${route.path}`, async ({ page }) => {
    await page.goto(route.path);
    const controls = page.locator(CONTROLS);
    const count = await controls.count();
    expect(count, `no interactive control found on ${route.path}`).toBeGreaterThan(0);

    const failures: string[] = [];
    for (let index = 0; index < count; index++) {
      const control = controls.nth(index);
      const label = await control.evaluate(
        (element) =>
          `<${element.tagName.toLowerCase()}> "${(element.textContent ?? '').trim().slice(0, 40)}"`,
      );
      const box = await control.boundingBox();
      if (!box) {
        failures.push(`${label}: no bounding box (not rendered)`);
        continue;
      }
      if (box.width < 24 || box.height < 24) {
        failures.push(`${label}: ${box.width.toFixed(1)}x${box.height.toFixed(1)} px < 24x24`);
      }
    }
    expect(failures, `targets under 24x24 px on ${route.path}:\n${failures.join('\n')}`).toEqual(
      [],
    );
  });
}

// ---------------------------------------------------------------------------
// Pending point 15 (2) and (3): non-text contrast and hover/focus states
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  for (const theme of ['light', 'dark'] as const) {
    test.describe(`${route.path} in the ${theme} theme`, () => {
      test.use({ colorScheme: theme });

      test('non-text contrast, focus indicator and hover/focus states meet WCAG AA', async ({
        page,
      }) => {
        await page.goto(route.path);
        const activeTheme = await page.locator('html').getAttribute('data-theme');
        expect
          .soft(activeTheme, `the ${theme} theme must be active before measuring (data-theme)`)
          .toBe(theme);

        // (2) Meaningful component borders: 3:1 against the surface they
        // enclose and against the page behind them (1.4.11).
        for (const border of MEANINGFUL_BORDERS) {
          const probe = await probeColors(page, border.selector);
          expect
            .soft(probe.borderWidth, `${border.label}: border width (${probe.rawBorder})`)
            .toBeGreaterThanOrEqual(1);
          expectContrast(
            probe.borderColor,
            probe.ownLayers,
            MIN_NON_TEXT_CONTRAST,
            `${border.label} against its surface`,
          );
          expectContrast(
            probe.borderColor,
            probe.parentLayers,
            MIN_NON_TEXT_CONTRAST,
            `${border.label} against the page`,
          );
        }

        // (3) Text contrast in the hover state (1.4.3).
        for (const target of HOVER_TARGETS) {
          const probe = await probeColors(page, target.selector, true);
          expectContrast(
            probe.text,
            probe.ownLayers,
            AA_NORMAL_TEXT,
            `${target.label} text on :hover (${probe.rawText})`,
          );
        }
        // Leave the hovered control before measuring the focus states.
        await page.mouse.move(0, 0);

        // (2)+(3) Keyboard focus on every control: visible indicator (2.4.7),
        // 3:1 indicator contrast (1.4.11), 4.5:1 text (1.4.3), not obscured
        // (2.4.11).
        const focusable = page.locator(CONTROLS);
        const count = await focusable.count();
        expect(count, 'the page must have focusable controls').toBeGreaterThan(0);
        for (let index = 0; index < count; index++) {
          await page.keyboard.press('Tab');
          const probe = await probeFocused(page);
          const label = `focus stop #${index + 1} <${probe.tag}> "${probe.textContent}"`;
          expect
            .soft(probe.outlineStyle, `${label}: focus must be visible (outline-style)`)
            .not.toBe('none');
          expect
            .soft(probe.outlineWidth, `${label}: outline width`)
            .toBeGreaterThanOrEqual(1);
          expectContrast(
            probe.outlineColor,
            probe.parentLayers,
            MIN_NON_TEXT_CONTRAST,
            `${label}: focus indicator`,
          );
          expectContrast(
            probe.text,
            probe.ownLayers,
            AA_NORMAL_TEXT,
            `${label}: text while focused (${probe.rawText})`,
          );
          expect
            .soft(probe.inViewport, `${label}: the focused control must stay in the viewport`)
            .toBe(true);
        }
      });
    });
  }
}
