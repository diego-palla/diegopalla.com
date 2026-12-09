import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Gate UNIT-01 (T-014; MF-07 T-030/T-031): the design-token contract of
 * ADR-005 extended with the mixed-accent palette.
 *
 * `tokens.css` is read as plain text (vitest stubs CSS imports, so the file
 * is loaded through `node:fs`, not the module pipeline) and the WCAG 2.x
 * contrast formula is re-implemented locally, mirroring `e2e/contrast.ts`:
 * every token pair the layout uses for text (text / muted / accent /
 * accent-2) against every painted surface (bg / surface / surface-alt) must
 * reach 4.5:1 in BOTH themes. The test also guards the structural
 * invariants that are easy to break by editing the CSS by hand:
 *   - the dark theme is declared twice (manual `[data-theme="dark"]` and the
 *     zero-JS `prefers-color-scheme` fallback) and the two blocks must stay
 *     identical;
 *   - `color-scheme` matches the theme (native widgets follow it);
 *   - the dark background is really darker than the light one;
 *   - the type scale is fluid (`clamp()`), per the frozen design direction;
 *   - the MF-07 decorative tokens (accent-3, accent-soft) never paint text
 *     in `base.css` (they are diagram fills and rules only).
 */

/** Token source with comments stripped (declaration blocks never nest). */
const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

/** Custom-property declarations of the block body `blockCss`. */
function declarations(blockCss: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [, name, value] of blockCss.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    result[`--${name}`] = value.trim();
  }
  return result;
}

/** First block matching `selector`, or null when the selector is absent. */
function blockOf(selector: RegExp): string | null {
  const match = selector.exec(css);
  return match ? match[1] : null;
}

const lightBlock = blockOf(/:root\s*\{([^}]*)\}/);
const darkBlock = blockOf(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/);
const darkFallbackBlock = blockOf(/:root:not\(\[data-theme\]\)\s*\{([^}]*)\}/);

const COLOR_TOKENS = [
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

const FOREGROUND_TOKENS = ['--color-text', '--color-text-muted', '--color-accent', '--color-accent-2'] as const;
const BACKGROUND_TOKENS = ['--color-bg', '--color-surface', '--color-surface-alt'] as const;

/** Tokens introduced in MF-07 that are decorative-only (never text color). */
const DECORATIVE_TOKENS = ['--color-accent-3', '--color-accent-soft'] as const;

/** AA minimum for normal-size text (WCAG 2.2, 1.4.3). */
const AA_NORMAL_TEXT = 4.5;

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function parseHexToken(value: string | undefined, token: string): Rgb {
  const match = /^#([0-9a-f]{6})$/i.exec((value ?? '').trim());
  if (!match) {
    throw new Error(`Token ${token} must be an opaque #rrggbb value (got "${value}").`);
  }
  const hex = match[1];
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
}

function linearChannel(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance({ r, g, b }: Rgb): number {
  return 0.2126 * linearChannel(r) + 0.7152 * linearChannel(g) + 0.0722 * linearChannel(b);
}

function contrastRatio(foreground: Rgb, background: Rgb): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

describe('design tokens (UNIT-01, T-014)', () => {
  it('declares the light and dark theme blocks', () => {
    expect(lightBlock, 'tokens.css must declare the :root light block').not.toBeNull();
    expect(darkBlock, 'tokens.css must declare the :root[data-theme="dark"] block').not.toBeNull();
    expect(
      darkFallbackBlock,
      'tokens.css must declare :root:not([data-theme]) for the zero-JS fallback',
    ).not.toBeNull();
  });

  it('declares the full color token set in both themes', () => {
    for (const [theme, block] of [
      ['light', lightBlock],
      ['dark', darkBlock],
    ] as const) {
      for (const token of COLOR_TOKENS) {
        expect(declarations(block!)[token], `${theme} theme must declare ${token}`).toMatch(
          /^#[0-9a-f]{6}$/i,
        );
      }
    }
  });

  for (const fg of FOREGROUND_TOKENS) {
    for (const bg of BACKGROUND_TOKENS) {
      it(`keeps ${fg} AA-readable on ${bg} in both themes`, () => {
        for (const [theme, block] of [
          ['light', lightBlock],
          ['dark', darkBlock],
        ] as const) {
          const tokens = declarations(block!);
          const ratio = contrastRatio(parseHexToken(tokens[fg], fg), parseHexToken(tokens[bg], bg));
          expect(
            ratio,
            `${theme}: ${fg} (${tokens[fg]}) on ${bg} (${tokens[bg]}) must be >= ${AA_NORMAL_TEXT}:1`,
          ).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
        }
      });
    }
  }

  it('keeps the zero-JS fallback identical to the manual dark theme', () => {
    expect(declarations(darkFallbackBlock!), 'the fallback redefines the same dark tokens').toEqual(
      declarations(darkBlock!),
    );
  });

  it('declares color-scheme per theme', () => {
    expect(lightBlock, ':root must opt into the light color scheme').toMatch(/color-scheme:\s*light/);
    expect(darkBlock, '[data-theme="dark"] must opt into the dark color scheme').toMatch(
      /color-scheme:\s*dark/,
    );
    expect(darkFallbackBlock, 'the media fallback must opt into the dark color scheme').toMatch(
      /color-scheme:\s*dark/,
    );
  });

  it('makes the dark background strictly darker than the light one', () => {
    const darkBg = parseHexToken(declarations(darkBlock!)['--color-bg'], '--color-bg');
    const lightBg = parseHexToken(declarations(lightBlock!)['--color-bg'], '--color-bg');
    expect(relativeLuminance(darkBg)).toBeLessThan(relativeLuminance(lightBg));
  });

  it('keeps the type scale fluid', () => {
    const fontTokens = Object.entries(declarations(lightBlock!)).filter(([name]) =>
      name.startsWith('--font-size-'),
    );
    expect(fontTokens.length, 'the light block declares font-size tokens').toBeGreaterThan(0);
    for (const [name, value] of fontTokens) {
      expect(value, `${name} must be a fluid clamp() size`).toContain('clamp(');
    }
  });

  it('widens the main container to 72rem (T-033)', () => {
    expect(declarations(lightBlock!)['--container-max']).toBe('72rem');
  });

  it('never paints text with the decorative accent tokens (T-032)', () => {
    const baseCss = readFileSync(new URL('./base.css', import.meta.url), 'utf8');
    for (const token of DECORATIVE_TOKENS) {
      expect(
        baseCss,
        `base.css must not declare color: var(${token}) anywhere`,
      ).not.toMatch(new RegExp(`color\\s*:\\s*var\\(${token}\\)`));
    }
  });
});
