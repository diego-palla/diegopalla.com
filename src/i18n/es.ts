import type { Dictionary } from './en';

/**
 * Spanish UI dictionary (same key set as the English one).
 *
 * MF-07 (T-036): the role title stays the untranslated "Engineering Manager"
 * (owner decision: no "Responsable de Ingeniería") and the hero tagline
 * mentions "SW & AI" instead of ".NET".
 */
export const es: Dictionary = {
  site: {
    title: 'Diego Palla · Engineering Manager',
    description:
      'Sitio personal de Diego Palla, Engineering Manager con base en A Coruña: sobre mí, experiencia y proyectos.',
  },
  skipToContent: 'Saltar al contenido',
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
    photoAlt: 'Foto de retrato de Diego Palla',
  },
  theme: {
    toggleLabelDark: 'Cambiar al tema oscuro',
    toggleLabelLight: 'Cambiar al tema claro',
    dark: 'Oscuro',
    light: 'Claro',
  },
  sectionNav: {
    label: 'Secciones',
  },
  sections: {
    about: 'Sobre mí',
    skills: 'Habilidades y prácticas',
    methodology: 'Metodología y entrega',
    experience: 'Experiencia',
    projects: 'Proyectos',
    hobbies: 'Más allá del trabajo',
    contact: 'Contacto',
  },
  experience: {
    present: 'actualidad',
    earlier: 'Roles anteriores',
  },
  projects: {
    visit: 'Visitar sitio',
    more: 'Más proyectos',
  },
  contact: {
    intro: 'Puedes encontrarme en:',
    linkedin: 'Perfil de LinkedIn',
    github: 'Perfil de GitHub',
    fabLabel: 'Contacto',
    fabName: 'Menú de contacto',
  },
  footer: {
    copyright: '© {year} Diego Palla. Todos los derechos reservados.',
    license: 'El código de este sitio se publica bajo la licencia MIT.',
    source: 'Ver el código fuente del sitio en GitHub',
  },
  notFound: {
    pageTitle: 'Página no encontrada · Diego Palla',
    title: 'Página no encontrada',
    message: 'La página que buscas no existe o se ha trasladado.',
    home: 'Volver al inicio',
  },
};
