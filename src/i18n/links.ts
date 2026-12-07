/**
 * Approved external URLs (docs/04-content-and-data-policy.md §2).
 *
 * Components never hard-code user-facing strings (NFR-07): link targets live
 * here and their labels in the dictionaries, so copy edits never touch a
 * component. These are the only external destinations of the landing pages.
 */
export const LINKS = {
  linkedinProfile: 'https://es.linkedin.com/in/diegopalla',
  githubProfile: 'https://github.com/diego-palla',
  sourceRepository: 'https://github.com/diego-palla/diegopalla.com',
} as const;
