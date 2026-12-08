import { describe, expect, it } from 'vitest';
import { en } from './en';
import { es } from './es';
import { gl } from './gl';
import { LINKS } from './links';

/**
 * T-017 wording closure (FR-05, gate UNIT-01): the external-destination
 * contract of the site, as a unit gate. Every LINKS value must be an absolute
 * `https://` URL on a hostname approved by docs/04-content-and-data-policy.md
 * §2, and no `mailto:`/`tel:` scheme may appear anywhere in the shipped copy
 * (the site publishes no e-mail address and no phone number by policy).
 * Test literals stay language-neutral: hostnames and scheme names only.
 */

/** Hostnames of the allowlist row "Links" in docs/04 §2. */
const APPROVED_HOSTS = new Set(['es.linkedin.com', 'github.com']);

/** Schemes forbidden anywhere in the shipped copy (no e-mail, no phone). */
const FORBIDDEN_SCHEMES = ['mailto:', 'tel:'] as const;

/** Every string leaf of an object tree, in insertion order. */
function leafValues(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value !== 'object' || value === null) return [];
  return Object.values(value).flatMap(leafValues);
}

/** Asserts no forbidden scheme appears in a set of shipped strings. */
function expectNoForbiddenScheme(source: string, values: readonly string[]): void {
  for (const value of values) {
    const lower = value.toLowerCase();
    for (const scheme of FORBIDDEN_SCHEMES) {
      expect(lower, `${source} must not contain "${scheme}"`).not.toContain(scheme);
    }
  }
}

describe('external link registry (T-017 closure, FR-05)', () => {
  it('declares at least one approved external link', () => {
    expect(Object.values(LINKS).length).toBeGreaterThan(0);
  });

  it('declares only absolute https:// URLs on allowlisted hostnames', () => {
    for (const [name, value] of Object.entries(LINKS)) {
      const url = new URL(value); // throws when the value is relative or malformed
      expect(url.protocol, `${name} must use the https scheme`).toBe('https:');
      expect(
        APPROVED_HOSTS.has(url.hostname),
        `${name} hostname "${url.hostname}" must be approved by docs/04 §2`,
      ).toBe(true);
    }
  });

  it('keeps every dictionary and the link registry free of mailto: and tel:', () => {
    expectNoForbiddenScheme('LINKS', Object.values(LINKS));
    for (const [name, dictionary] of Object.entries({ en, es, gl })) {
      expectNoForbiddenScheme(name, leafValues(dictionary));
    }
  });
});
