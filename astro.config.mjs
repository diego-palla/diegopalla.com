// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// GitHub Pages preview builds set BASE_PATH=/diegopalla.com because the site is
// served from a subdirectory there; production serves it from the domain root.
export default defineConfig({
  site: 'https://www.diegopalla.com',
  base: process.env.BASE_PATH ?? '/',
  output: 'static',
  integrations: [
    // SEO pack (T-021): sitemap-index.xml + sitemap-0.xml on the production
    // origin (`site` above), mirroring the MF-02 decision that indexable URLs
    // always point at the production domain regardless of the build base.
    // The localized "not found" routes are error pages, not content: they are
    // excluded so the sitemap lists exactly the three landing URLs.
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
});
