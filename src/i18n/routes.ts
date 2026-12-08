import type { Language } from './index';

/**
 * Route paths of the three localized routes (ADR-003). These are the
 * production paths used for canonical and hreflang URLs.
 */
export const LANGUAGE_ROUTES: Record<Language, string> = {
  en: '/',
  es: '/es/',
  gl: '/gl/',
};

/**
 * Base-aware path of a language route for internal links. GitHub Pages
 * preview builds serve the site from a subdirectory (`BASE_PATH` is set to
 * `/diegopalla.com`), so every internal link must respect
 * `import.meta.env.BASE_URL`; local and production builds serve it at `/`.
 */
export function localizedPath(lang: Language): string {
  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return lang === 'en' ? baseUrl : `${baseUrl}${lang}/`;
}

/**
 * Base-aware href of a static asset shipped in `public/` (favicons, OG
 * image). Same rationale as `localizedPath`: a GitHub Pages preview build
 * serves the site under a base path, so a hard-coded `/favicon.svg` would
 * 404 there while production serves it at the domain root.
 */
export function publicAssetPath(filename: string): string {
  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${baseUrl}${filename.replace(/^\//, '')}`;
}
