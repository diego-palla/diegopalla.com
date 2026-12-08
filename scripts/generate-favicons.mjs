#!/usr/bin/env node
/**
 * Favicon maintenance utility (T-021, docs/05-information-architecture.md §6:
 * "SVG + PNG fallbacks").
 *
 * Rasterizes `public/favicon.svg` into the PNG fallbacks that browsers and
 * Apple platforms request when they cannot use the SVG:
 *
 *   - `public/favicon-192.png`   (192x192, PNG link fallback in the head)
 *   - `public/favicon-512.png`   (512x512, large home-screen / PWA icon)
 *   - `public/apple-touch-icon.png` (180x180, Apple touch icon)
 *
 * The PNGs are committed as static files under `public/`, so this script is a
 * maintenance utility, not a build step: re-run it only when the SVG mark
 * changes and commit the new PNGs together with the SVG.
 *
 *   node scripts/generate-favicons.mjs
 *
 * `sharp` is not a direct dependency of this repository: it is already present
 * in `node_modules/` as a transitive dependency of `astro` (Astro's image
 * pipeline ships it for exactly this rasterization job), so running this
 * script adds nothing to the dependency tree. If a future Astro upgrade ever
 * drops it, install it explicitly first (`npm install --save-dev sharp`).
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(repoRoot, 'public', 'favicon.svg');

/** Rasterization targets: output file and square edge in px. */
const TARGETS = [
  { file: 'favicon-192.png', size: 192, flatten: false },
  { file: 'favicon-512.png', size: 512, flatten: false },
  { file: 'apple-touch-icon.png', size: 180, flatten: true },
];

/**
 * The SVG viewBox is 64 units, which librsvg renders at 64 px under the
 * default 72 dpi. A density of 576 (72 x 8) makes it rasterize the source at
 * 512 px — the largest target — so every PNG is downscaled from one crisp
 * high-resolution raster instead of upscaled.
 */
const DENSITY = 576;

/**
 * Apple platforms apply their own corner mask to touch icons and composite
 * them on unknown backgrounds, so `apple-touch-icon.png` must be full-bleed
 * and opaque: the transparent corners of the rounded-square SVG are filled
 * with the mark's own background color before writing the file.
 */
const APPLE_FLATTEN_BACKGROUND = '#0e6e68';

const svg = await readFile(sourcePath);

for (const { file, size, flatten } of TARGETS) {
  const outPath = path.join(repoRoot, 'public', file);
  let pipeline = sharp(svg, { density: DENSITY }).resize(size, size);
  if (flatten) {
    pipeline = pipeline.flatten({ background: APPLE_FLATTEN_BACKGROUND });
  }
  const info = await pipeline.png().toFile(outPath);
  console.log(`${file}: ${info.width}x${info.height}, ${info.size} bytes`);
}
console.log(`Done. Commit the generated PNGs in public/ together with favicon.svg.`);
