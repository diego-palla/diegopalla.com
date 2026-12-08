import type { Dictionary } from './en';

/**
 * Galician UI dictionary (draft; the owner, a native speaker, reviews it at
 * the MF-02 acceptance, per docs/progress.md pending point 6).
 */
export const gl: Dictionary = {
  site: {
    title: 'Diego Palla · Responsable de Enxeñaría de Software',
    description:
      'Sitio persoal de Diego Palla, responsable de enxeñaría de software con base en A Coruña: sobre min, experiencia e proxectos.',
  },
  skipToContent: 'Saltar ao contido',
  header: {
    name: 'Diego Palla',
    role: 'Responsable de Enxeñaría de Software',
  },
  language: {
    navLabel: 'Idiomas',
    en: 'English',
    es: 'Español',
    gl: 'Galego',
  },
  hero: {
    title: 'Diego Palla',
    tagline: 'Responsable de enxeñaría e arquitecto .NET con base en A Coruña, Galicia.',
    photoAlt: 'Retrato fotográfico de Diego Palla',
  },
  theme: {
    toggleLabelDark: 'Cambiar ao tema escuro',
    toggleLabelLight: 'Cambiar ao tema claro',
    dark: 'Escuro',
    light: 'Claro',
  },
  sections: {
    about: 'Sobre min',
    experience: 'Experiencia',
    projects: 'Proxectos',
    contact: 'Contacto',
  },
  experience: {
    present: 'actualidade',
  },
  projects: {
    visit: 'Visitar sitio',
  },
  contact: {
    intro: 'Podes atoparme en:',
    linkedin: 'Perfil de LinkedIn',
    github: 'Perfil de GitHub',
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
