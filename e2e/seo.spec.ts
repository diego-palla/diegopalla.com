import { expect, test } from '@playwright/test';
import { ROUTES } from './routes';

/** SEO basics: per-language title, description, canonical and hreflang. */
const SITE = 'https://www.diegopalla.com';

for (const route of ROUTES) {
  test.describe(`SEO on ${route.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.path);
    });

    test('has a title and a description', async ({ page }) => {
      await expect(page).toHaveTitle(/\S/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
    });

    test('declares the canonical URL', async ({ page }) => {
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${SITE}${route.path}`,
      );
    });

    test('declares the hreflang alternates and x-default', async ({ page }) => {
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
        'href',
        `${SITE}/`,
      );
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute(
        'href',
        `${SITE}/es/`,
      );
      await expect(page.locator('link[rel="alternate"][hreflang="gl"]')).toHaveAttribute(
        'href',
        `${SITE}/gl/`,
      );
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
        'href',
        `${SITE}/`,
      );
    });
  });
}
