import { expect, test } from '@playwright/test';
import { ROUTES } from './routes';

/** E2E-01: every route renders all sections and anchors. */
const SECTIONS = ['about', 'experience', 'projects', 'contact'] as const;

for (const route of ROUTES) {
  test.describe(`landing ${route.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.path);
    });

    test('sets the document language', async ({ page }) => {
      await expect(page.locator('html')).toHaveAttribute('lang', route.lang);
    });

    test('has a single h1', async ({ page }) => {
      await expect(page.locator('h1')).toHaveCount(1);
    });

    test('renders the four sections with one h2 each', async ({ page }) => {
      for (const id of SECTIONS) {
        const section = page.locator(`section#${id}`);
        await expect(section).toHaveCount(1);
        await expect(section.locator('h2')).toHaveCount(1);
      }
    });

    test('fills experience, projects and contact', async ({ page }) => {
      await expect(page.locator('#experience ol.timeline > li').first()).toBeVisible();
      await expect(page.locator('#projects article.project-card').first()).toBeVisible();
      await expect(page.locator('#contact a')).toHaveCount(2);
    });

    test('jumps to a section anchor', async ({ page }) => {
      await page.goto(`${route.path}#experience`);
      await expect(page.locator('#experience')).toBeInViewport();
    });
  });
}
