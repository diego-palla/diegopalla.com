import { expect, test } from '@playwright/test';
import { ROUTES } from './routes';

/** MF-08: the staging build is marked and never indexable. */
for (const route of ROUTES) {
  test.describe(`staging mode on ${route.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.path);
    });

    test('shows the STAGING banner', async ({ page }) => {
      const banner = page.locator('.staging-banner');
      await expect(banner).toBeVisible();
      await expect(banner).toHaveText('STAGING');
    });

    test('is not indexable', async ({ page }) => {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /noindex/,
      );
    });
  });
}
