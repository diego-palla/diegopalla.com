/**
 * English UI dictionary: the canonical shape of the site copy (ADR-003).
 *
 * `es.ts` and `gl.ts` annotate their objects with `Dictionary`, so a missing
 * or extra key is a TypeScript error and the three key sets stay identical
 * (gate UNIT-01). Every string is allowlisted site copy
 * (docs/04-content-and-data-policy.md §2): no personal data beyond it.
 *
 * MF-07 (T-034...T-036): the in-page section menu, the new sections and the
 * ES/GL copy refinements extend this shape; "Engineering Manager" stays
 * untranslated in every language.
 */
export const en = {
  site: {
    title: 'Diego Palla · Software Engineering Manager',
    description:
      'Personal website of Diego Palla, software engineering manager based in A Coruña: about, experience and projects.',
  },
  skipToContent: 'Skip to content',
  header: {
    name: 'Diego Palla',
    role: 'SW & AI Engineering Manager',
  },
  language: {
    navLabel: 'Languages',
    en: 'English',
    es: 'Español',
    gl: 'Galego',
  },
  hero: {
    title: 'Diego Palla',
    tagline: 'Engineering manager working across SW & AI, based in A Coruña, Galicia.',
    photoAlt: 'Portrait photo of Diego Palla',
  },
  theme: {
    toggleLabelDark: 'Toggle dark theme',
    toggleLabelLight: 'Toggle light theme',
    dark: 'Dark',
    light: 'Light',
  },
  sectionNav: {
    label: 'Sections',
  },
  sections: {
    about: 'About',
    skills: 'Skills & practices',
    methodology: 'Methodology & delivery',
    experience: 'Experience',
    projects: 'Projects',
    hobbies: 'Beyond work',
    contact: 'Contact',
  },
  experience: {
    present: 'present',
    earlier: 'Earlier roles',
  },
  projects: {
    visit: 'Visit site',
    more: 'More projects',
  },
  contact: {
    intro: 'You can find me on:',
    linkedin: 'LinkedIn profile',
    github: 'GitHub profile',
    fabLabel: 'Contact',
    fabName: 'Contact menu',
  },
  footer: {
    copyright: '© {year} Diego Palla. All rights reserved.',
    license: 'The code of this site is published under the MIT license.',
    source: 'View the site source on GitHub',
  },
  notFound: {
    pageTitle: 'Page not found · Diego Palla',
    title: 'Page not found',
    message: 'The page you are looking for does not exist or has moved.',
    home: 'Back to home',
  },
};

/** Shape every language dictionary must match exactly (same keys, strings). */
export type Dictionary = typeof en;
