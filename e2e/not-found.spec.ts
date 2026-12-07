import { expect, test } from '@playwright/test';

/**
 * E2E-04: the 404 page is localized and links home. GitHub Pages serves the
 * root 404.html for every unknown path; the other languages live at
 * /es/404/ and /gl/404/ (static hosting note).
 */
const CASES = [
  { path: '/404.html', lang: 'en', home: '/' },
  { path: '/es/404/', lang: 'es', home: '/es/' },
  { path: '/gl/404/', lang: 'gl', home: '/gl/' },
] as const;

for (const notFound of CASES) {
  test.describe(`404 at ${notFound.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(notFound.path);
    });

    test('is localized', async ({ page }) => {
      await expect(page.locator('html')).toHaveAttribute('lang', notFound.lang);
      await expect(page.locator('.not-found h1')).toBeVisible();
      await expect(page.locator('h1')).toHaveCount(1);
    });

    test('links home', async ({ page }) => {
      await expect(page.locator('.not-found a')).toHaveAttribute('href', notFound.home);
    });

    test('has no canonical URL', async ({ page }) => {
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    });
  });
}
