# ADR-003 — Trilingual content with English at the root

**Status:** accepted (Phase 0, amended at the veto review 2026-12-07) · **Scope:** i18n

## Context

The owner speaks Spanish and Galician natively and English at full professional
level. The Phase 0 draft proposed Spanish at the root; at the one-by-one veto
review of 2026-12-07 the owner chose **English as the default** to address an
international audience first, keeping the three languages one click away.

## Options considered

1. **Spanish at the root** — best for the Spain-based majority; rejected by the owner at the review.
2. **Galician at the root** — identity statement; surprises the majority audience and complicates SEO for the wider market.
3. **English at the root** — international default; **chosen**.
4. **Three languages with no default** — not viable: the root must serve exactly one.

## Decision

**Three languages: English at `/` (unprefixed default), Spanish at `/es/`,
Galician at `/gl/`**, with:

- a language switcher in the header with `aria-current`, preserving anchors;
- `hreflang` alternates + `x-default` pointing to `/`;
- typed dictionaries with a completeness gate (UNIT-01): a missing key fails the build;
- the owner (native speaker) reviews the Spanish and Galician copy in MF-02 acceptance.

## Consequences

- Every string exists three times: content maintenance is tripled (mitigated by file-based copy, US-05).
- Dictionary completeness and localized 404/meta become explicit gates (E2E-02, E2E-04, SEO-01).
- The default-audience story is international; Spanish and Galician remain fully first-class routes with equal switcher prominence.
- Switching the default language later is a routing + redirect change plus a new ADR, not a rewrite.
