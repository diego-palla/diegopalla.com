import { expect, test } from '@playwright/test';
import { PATHS, ROUTES } from './routes';

/** E2E-02: the switcher preserves the route and the anchor, aria-current correct. */
for (const route of ROUTES) {
  test.describe(`language switcher on ${route.path}`, () => {
    test('links the three languages and marks the active one', async ({ page }) => {
      await page.goto(route.path);
      const links = page.locator('nav.language-switcher a');
      await expect(links).toHaveCount(3);
      for (const [lang, path] of Object.entries(PATHS)) {
        await expect(links.and(page.locator(`[hreflang="${lang}"]`))).toHaveAttribute('href', path);
      }
      const current = page.locator('nav.language-switcher a[aria-current="page"]');
      await expect(current).toHaveCount(1);
      await expect(current).toHaveAttribute('hreflang', route.lang);
    });

    test('keeps the current anchor when switching language', async ({ page }) => {
      const other = route.lang === 'en' ? 'es' : 'en';
      await page.goto(`${route.path}#projects`);
      await page.locator(`nav.language-switcher a[hreflang="${other}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${PATHS[other]}#projects$`));
    });
  });
}
