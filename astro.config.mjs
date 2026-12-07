// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages preview builds set BASE_PATH=/diegopalla.com because the site is
// served from a subdirectory there; production serves it from the domain root.
export default defineConfig({
  site: 'https://www.diegopalla.com',
  base: process.env.BASE_PATH ?? '/',
  output: 'static',
});
