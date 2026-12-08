/**
 * Dependency-free WCAG 2.x contrast math shared by the E2E specs (NFR-01).
 * Colors are resolved in the page (see `design.spec.ts`) and passed here as
 * sRGB channels 0-255 with an alpha 0-1, so the ratio is computed with the
 * exact formula of https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio.
 */

export interface Rgba {
  r: number;
  g: number;
  b: number;
  /** Opacity, 0-1. */
  a: number;
}

/** Minimum contrast ratio for normal-size text (WCAG 2.2 AA, 1.4.3). */
export const AA_NORMAL_TEXT = 4.5;

/** Composites a (possibly translucent) foreground over a background. */
export function compositeOver(foreground: Rgba, background: Rgba): Rgba {
  const alpha = foreground.a;
  return {
    r: foreground.r * alpha + background.r * (1 - alpha),
    g: foreground.g * alpha + background.g * (1 - alpha),
    b: foreground.b * alpha + background.b * (1 - alpha),
    a: 1,
  };
}

/**
 * Resolves the effective background from the layer stack of an element:
 * layers are ordered from the element itself upwards (topmost first) and the
 * last one must be opaque, which the design contract guarantees.
 */
export function effectiveBackground(layers: Rgba[]): Rgba {
  const bottom = layers[layers.length - 1];
  if (!bottom) throw new Error('no background layer found');
  if (bottom.a < 1) throw new Error('the bottom background layer is not opaque');
  return layers.slice(0, -1).reduceRight((background, layer) => compositeOver(layer, background), bottom);
}

function linearChannel(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance of an opaque color (WCAG 2.x definition). */
export function relativeLuminance(color: Rgba): number {
  return (
    0.2126 * linearChannel(color.r) +
    0.7152 * linearChannel(color.g) +
    0.0722 * linearChannel(color.b)
  );
}

/** Contrast ratio between a text color (alpha allowed) and an opaque background. */
export function contrastRatio(foreground: Rgba, background: Rgba): number {
  const text = foreground.a >= 1 ? foreground : compositeOver(foreground, background);
  const first = relativeLuminance(text);
  const second = relativeLuminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Human-readable color for assertion messages. */
export function formatRgba({ r, g, b, a }: Rgba): string {
  return a >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
}
