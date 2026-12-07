import { expect, test } from '@playwright/test';
import { ROUTES } from './routes';

/**
 * E2E-03: external links are well formed and only the owner-approved
 * destinations appear. Live dead-link checks stay a manual review.
 */
const LINKEDIN = 'https://es.linkedin.com/in/diegopalla';
const GITHUB = 'https://github.com/diego-palla';
const SOURCE = 'https://github.com/diego-palla/diegopalla.com';

for (const route of ROUTES) {
  test.describe(`external links on ${route.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.path);
    });

    test('contact section links only the approved profiles', async ({ page }) => {
      const hrefs = await page
        .locator('#contact a')
        .evaluateAll((nodes) => nodes.map((node) => (node as HTMLAnchorElement).href));
      expect(hrefs).toEqual([LINKEDIN, GITHUB]);
    });

    test('footer links the source repository', async ({ page }) => {
      await expect(page.locator('footer a')).toHaveAttribute('href', SOURCE);
    });

    test('every external link is https and there is no e-mail link', async ({ page }) => {
      const hrefs = await page
        .locator('a[href]')
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href') ?? ''));
      for (const href of hrefs) {
        expect(href.toLowerCase()).not.toContain('mailto:');
        if (/^[a-z][a-z0-9+.-]*:/i.test(href)) {
          expect(href.startsWith('https://')).toBe(true);
        }
      }
    });
  });
}
