/**
 * Landing routes and their language, shared by the E2E specs.
 * English is the unprefixed default at the root (ADR-003).
 */
export const ROUTES = [
  { path: '/', lang: 'en' },
  { path: '/es/', lang: 'es' },
  { path: '/gl/', lang: 'gl' },
] as const;

/** Localized route of each language, used by the switcher assertions. */
export const PATHS: Record<string, string> = { en: '/', es: '/es/', gl: '/gl/' };
