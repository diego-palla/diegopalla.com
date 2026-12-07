import { en, type Dictionary } from './en';
import { es } from './es';
import { gl } from './gl';

/** Site languages (ADR-003: English default, Spanish and Galician prefixed). */
export type Language = 'en' | 'es' | 'gl';

/** All languages, in switcher order. */
export const LANGUAGES: readonly Language[] = ['en', 'es', 'gl'];

/** The three dictionaries, addressable by language. */
export const dictionaries: Record<Language, Dictionary> = { en, es, gl };

export type { Dictionary };
