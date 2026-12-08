import { expect, test, type Page } from '@playwright/test';

import { ROUTES } from './routes';

/**
 * MF-04 acceptance scenarios (T-021, gate SEO-01): the SEO pack pinned by the
 * orchestrator from docs/02-specification.md FR-07, docs/06-test-plan.md
 * SEO-01 and docs/05-information-architecture.md §6.
 *
 * None of this exists on the site yet (no sitemap, robots.txt, favicon set or
 * Open Graph metadata): every check here is expected RED until the
 * Implementer ships them. The canonical/hreflang/title/description regression
 * stays in `seo.spec.ts`, untouched.
 */

const SITE = 'https://www.diegopalla.com';

/** Routes without canonical/hreflang (the localized 404 pages). */
const NOT_FOUND_PATHS = ['/404.html', '/es/404/', '/gl/404/'] as const;

/** Reads a required meta tag, asserting it appears exactly once. */
async function metaContent(page: Page, property: string): Promise<string> {
  const meta = page.locator(`meta[property="${property}"]`);
  await expect(meta, `meta[property="${property}"] must appear exactly once`).toHaveCount(1);
  const content = await meta.getAttribute('content');
  expect(content, `meta[property="${property}"] must have a content attribute`).not.toBeNull();
  return content ?? '';
}

/** All `<loc>` values of an XML document, in document order. */
function locs(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

// ---------------------------------------------------------------------------
// 1. Sitemap
// ---------------------------------------------------------------------------

test.describe('sitemap', () => {
  test('sitemap-index.xml references the per-route sitemap', async ({ request }) => {
    const response = await request.get('/sitemap-index.xml');
    expect(response.status(), 'sitemap-index.xml must be served at the site root').toBe(200);
    const entries = locs(await response.text());
    for (const entry of entries) {
      expect(
        entry.startsWith(`${SITE}/sitemap-`) && entry.endsWith('.xml'),
        `unexpected sitemap index entry "${entry}"`,
      ).toBe(true);
    }
    expect(entries, 'the index must reference sitemap-0.xml').toContain(`${SITE}/sitemap-0.xml`);
  });

  test('sitemap-0.xml lists exactly the three landing URLs', async ({ request }) => {
    const response = await request.get('/sitemap-0.xml');
    expect(response.status(), 'sitemap-0.xml must be served at the site root').toBe(200);
    const urls = locs(await response.text());
    expect(
      [...urls].sort(),
      'the sitemap must list the three landing URLs on the production origin and nothing else',
    ).toEqual([`${SITE}/`, `${SITE}/es/`, `${SITE}/gl/`].sort());
  });
});

// ---------------------------------------------------------------------------
// 2. robots.txt
// ---------------------------------------------------------------------------

test('robots.txt allows every agent and points to the sitemap', async ({ request }) => {
  const response = await request.get('/robots.txt');
  expect(response.status(), 'robots.txt must be served').toBe(200);
  const body = await response.text();
  expect(body, 'robots.txt must target every user agent').toMatch(/user-agent:\s*\*/i);
  const disallow = body
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^disallow:/i.test(line))
    .map((line) => line.replace(/^disallow:/i, '').trim())
    .filter(Boolean);
  expect(disallow, `robots.txt must not disallow any path: ${disallow.join(', ')}`).toEqual([]);
  expect(body, 'robots.txt must advertise the sitemap index').toContain(
    `Sitemap: ${SITE}/sitemap-index.xml`,
  );
});

// ---------------------------------------------------------------------------
// 3. Favicon set (SVG + PNG fallbacks + apple-touch-icon)
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  test(`favicon set on ${route.path}`, async ({ page, request }) => {
    await page.goto(route.path);
    const origin = new URL(page.url()).origin;

    const svg = page.locator('link[rel~="icon"][type="image/svg+xml"]');
    await expect(svg, 'the SVG favicon link must appear exactly once').toHaveCount(1);
    const svgHref = await svg.getAttribute('href');
    expect(svgHref, 'the SVG favicon needs an href').not.toBeNull();
    const svgUrl = new URL(svgHref ?? '', origin);
    expect(svgUrl.pathname, 'the SVG favicon must be /favicon.svg').toBe('/favicon.svg');
    const svgResponse = await request.get(svgUrl.href);
    expect(svgResponse.status(), 'favicon.svg must be served').toBe(200);
    expect(svgResponse.headers()['content-type'], 'favicon.svg content type').toContain(
      'image/svg+xml',
    );

    const png = page.locator('link[rel~="icon"][type="image/png"]');
    expect(
      await png.count(),
      'a PNG fallback favicon link is required (docs/05 §6: SVG + PNG fallbacks)',
    ).toBeGreaterThan(0);
    const pngHref = await png.first().getAttribute('href');
    expect(pngHref, 'the PNG fallback needs an href').not.toBeNull();
    const pngResponse = await request.get(new URL(pngHref ?? '', origin).href);
    expect(pngResponse.status(), 'the PNG fallback must be served').toBe(200);
    expect(pngResponse.headers()['content-type'], 'PNG fallback content type').toContain(
      'image/png',
    );

    const apple = page.locator('link[rel="apple-touch-icon"]');
    await expect(apple, 'the apple-touch-icon link must appear exactly once').toHaveCount(1);
    const appleHref = await apple.getAttribute('href');
    expect(appleHref, 'apple-touch-icon needs an href').not.toBeNull();
    const appleResponse = await request.get(new URL(appleHref ?? '', origin).href);
    expect(appleResponse.status(), 'apple-touch-icon must be served').toBe(200);
    expect(appleResponse.headers()['content-type'], 'apple-touch-icon content type').toContain(
      'image/png',
    );
  });
}

// ---------------------------------------------------------------------------
// 4. Open Graph per landing route
// ---------------------------------------------------------------------------

for (const route of ROUTES) {
  test(`Open Graph metadata on ${route.path}`, async ({ page, request }) => {
    await page.goto(route.path);
    const origin = new URL(page.url()).origin;

    expect(await metaContent(page, 'og:title')).toBe(await page.title());
    expect(await metaContent(page, 'og:description')).toBe(
      await page.locator('meta[name="description"]').getAttribute('content'),
    );
    expect(await metaContent(page, 'og:type')).toBe('website');

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical, `canonical on ${route.path}`).toBe(`${SITE}${route.path}`);
    expect(await metaContent(page, 'og:url')).toBe(canonical);

    const locale = await metaContent(page, 'og:locale');
    expect(
      locale.split(/[_-]/)[0].toLowerCase(),
      `og:locale "${locale}" must identify the route language ${route.lang}`,
    ).toBe(route.lang);
    const alternates = (
      await page
        .locator('meta[property="og:locale:alternate"]')
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('content') ?? ''))
    )
      .map((value) => value.split(/[_-]/)[0].toLowerCase())
      .sort();
    expect(
      alternates,
      'og:locale:alternate must list exactly the other two languages',
    ).toEqual(ROUTES.filter((other) => other.lang !== route.lang).map((other) => other.lang).sort());

    const image = await metaContent(page, 'og:image');
    const imageUrl = new URL(image);
    expect(imageUrl.origin, 'og:image must be absolute on the production origin').toBe(SITE);
    expect(imageUrl.pathname, 'og:image must be the approved photo copy').toBe('/og-image.jpg');
    const imageResponse = await request.get(new URL(imageUrl.pathname, origin).href);
    expect(imageResponse.status(), 'og-image.jpg must be served').toBe(200);
    expect(imageResponse.headers()['content-type'], 'og:image content type').toContain(
      'image/jpeg',
    );

    const heroAlt = await page.locator('.hero img.profile-photo').getAttribute('alt');
    expect(await metaContent(page, 'og:image:alt')).toBe(heroAlt);
  });
}

// ---------------------------------------------------------------------------
// 5. Regression: the 404 pages keep no canonical and no hreflang
// ---------------------------------------------------------------------------

for (const path of NOT_FOUND_PATHS) {
  test(`404 at ${path} keeps no canonical and no hreflang`, async ({ page }) => {
    await page.goto(path);
    await expect(
      page.locator('link[rel="canonical"]'),
      '404 pages must not declare a canonical URL',
    ).toHaveCount(0);
    await expect(
      page.locator('link[rel="alternate"][hreflang]'),
      '404 pages must not declare hreflang alternates',
    ).toHaveCount(0);
  });
}
