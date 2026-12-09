import type { Dictionary } from './en';

/**
 * Galician UI dictionary (draft; the owner, a native speaker, reviews it at
 * the acceptance, per docs/progress.md pending point 6).
 *
 * MF-07 (T-036): the role title stays the untranslated "Engineering Manager"
 * (owner decision: no "Responsable de Enxeñaría") and the hero tagline
 * mentions "SW & AI" instead of ".NET".
 */
export const gl: Dictionary = {
  site: {
    title: 'Diego Palla · Engineering Manager',
    description:
      'Sitio persoal de Diego Palla, Engineering Manager con base en A Coruña: sobre min, experiencia e proxectos.',
  },
  skipToContent: 'Saltar ao contido',
  header: {
    name: 'Diego Palla',
    role: 'Engineering Manager',
  },
  language: {
    navLabel: 'Idiomas',
    en: 'English',
    es: 'Español',
    gl: 'Galego',
  },
  hero: {
    title: 'Diego Palla',
    tagline: 'Engineering Manager en SW & AI, con base en A Coruña, Galicia.',
    photoAlt: 'Retrato fotográfico de Diego Palla',
  },
  theme: {
    toggleLabelDark: 'Cambiar ao tema escuro',
    toggleLabelLight: 'Cambiar ao tema claro',
    dark: 'Escuro',
    light: 'Claro',
  },
  sectionNav: {
    label: 'Seccións',
  },
  sections: {
    about: 'Sobre min',
    skills: 'Habilidades e prácticas',
    methodology: 'Metodoloxía e entrega',
    experience: 'Experiencia',
    projects: 'Proxectos',
    hobbies: 'Fóra do traballo',
    contact: 'Contacto',
  },
  experience: {
    present: 'actualidade',
    earlier: 'Roles anteriores',
  },
  projects: {
    visit: 'Visitar sitio',
    more: 'Máis proxectos',
  },
  contact: {
    intro: 'Podes atoparme en:',
    linkedin: 'Perfil de LinkedIn',
    github: 'Perfil de GitHub',
    fabLabel: 'Contacto',
    fabName: 'Menú de contacto',
  },
  footer: {
    copyright: '© {year} Diego Palla. Todos os dereitos reservados.',
    license: 'O código deste sitio publícase baixo a licenza MIT.',
    source: 'Ver o código fonte do sitio en GitHub',
  },
  notFound: {
    pageTitle: 'Páxina non atopada · Diego Palla',
    title: 'Páxina non atopada',
    message: 'A páxina que buscas non existe ou foi trasladada.',
    home: 'Volver ao inicio',
  },
};
