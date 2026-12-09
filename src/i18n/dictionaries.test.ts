import { describe, expect, it } from 'vitest';
import { en } from './en';
import { es } from './es';
import { gl } from './gl';

/**
 * Gate UNIT-01: dictionary completeness. The `Dictionary` type makes a
 * missing or extra key a compile error; these tests verify the same
 * invariant at runtime (the recursive key walk) plus value hygiene. Test
 * literals stay language-neutral: only English key names and structure.
 */

/** Every leaf path of an object tree, in insertion order. */
function leafPaths(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') return [prefix];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    leafPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

/** Every [path, value] leaf pair of an object tree. */
function leafEntries(value: unknown, prefix = ''): [string, string][] {
  if (typeof value === 'string') return [[prefix, value]];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    leafEntries(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe('UI dictionaries (UNIT-01)', () => {
  const dictionaries = { en, es, gl };

  it('declares identical key sets in the three languages', () => {
    const expected = leafPaths(en).sort();
    expect(leafPaths(es).sort(), 'es mirrors the en key set').toEqual(expected);
    expect(leafPaths(gl).sort(), 'gl mirrors the en key set').toEqual(expected);
  });

  it('contains only string leaves and no empty values', () => {
    for (const [name, dictionary] of Object.entries(dictionaries)) {
      for (const [path, value] of leafEntries(dictionary)) {
        expect(value.trim(), `${name}.${path} is a non-empty string`).not.toBe('');
      }
      const leafCount = leafPaths(dictionary).length;
      const stringCount = leafEntries(dictionary).length;
      expect(stringCount, `${name} has no non-string leaves`).toBe(leafCount);
    }
  });

  it('declares the seven landing sections and the three language labels', () => {
    for (const dictionary of [en, es, gl]) {
      expect(Object.keys(dictionary.sections).sort()).toEqual([
        'about',
        'contact',
        'experience',
        'hobbies',
        'methodology',
        'projects',
        'skills',
      ]);
      expect(Object.keys(dictionary.language).sort()).toEqual(['en', 'es', 'gl', 'navLabel']);
    }
  });

  it('defines language-specific site titles and descriptions', () => {
    // MF-07 (T-036): the owner-approved es/gl title is intentionally the same
    // untranslated string in both languages; only English differs.
    expect(es.site.title).toBe('Diego Palla · Engineering Manager');
    expect(gl.site.title).toBe('Diego Palla · Engineering Manager');
    expect(new Set([en.site.title, es.site.title]).size, 'the en title differs from es/gl').toBe(2);
    expect(new Set([en.site.description, es.site.description, gl.site.description]).size).toBe(3);
  });

  it('mentions SW & AI in every hero tagline without .NET (T-036)', () => {
    for (const [name, dictionary] of Object.entries(dictionaries)) {
      expect(dictionary.hero.tagline, `${name} hero.tagline mentions SW & AI`).toContain('SW & AI');
      expect(dictionary.hero.tagline, `${name} hero.tagline drops .NET`).not.toContain('.NET');
    }
  });

  it('keeps the header role untranslated in es and gl (T-036)', () => {
    expect(es.header.role).toBe('Engineering Manager');
    expect(gl.header.role).toBe('Engineering Manager');
    expect(es.site.title, 'the es site title keeps the role').toContain('Engineering Manager');
    expect(gl.site.title, 'the gl site title keeps the role').toContain('Engineering Manager');
  });
});
