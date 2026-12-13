import { expect, test } from '@playwright/test';
import { ROUTES } from './routes';

/**
 * E2E-01: every route renders all sections and anchors. MF-07 extended the
 * landing with skills, methodology and hobbies (FR-01, owner-approved scope).
 */
const SECTIONS = [
  'about',
  'skills',
  'methodology',
  'experience',
  'projects',
  'hobbies',
  'contact',
] as const;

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

    test('renders the seven sections with one h2 each', async ({ page }) => {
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

    test('has no staging banner and is indexable', async ({ page }) => {
      await expect(page.locator('.staging-banner')).toHaveCount(0);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    });
  });
}
