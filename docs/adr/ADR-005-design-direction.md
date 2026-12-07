# ADR-005 — Design direction: "Atlantic minimal" (variant A)

**Status:** accepted (Phase 0, 2026-12-07) · **Scope:** visual design · **Veto window:** before MF-03 runs

## Context

The owner delegates the visual design but the micro-phases run **unattended**, so
the direction must be frozen now, not chosen interactively mid-build. Constraints:
WCAG 2.2 AA contrast in both themes, Lighthouse ≥ 90, zero-JS baseline, no
third-party font CDNs, and maintainable design tokens.

## Variants considered

| Variant | Idea | Risks |
| --- | --- | --- |
| **A — Atlantic minimal** | Light-first, generous whitespace, system sans typography, one accent color (Atlantic blue-green), dark mode via toggle | Lowest a11y/performance risk; the "safest" option |
| B — Editorial dark | Dark-first, serif display headings, high-contrast paper-on-ink | Dark-first hurts default readability; serif display needs self-hosted fonts |
| C — Technical grid | Engineering "index card" look, monospace accents, grid-heavy | Can read as gimmicky; mono everywhere hurts long-copy readability |

## Decision

**Variant A "Atlantic minimal"**, implemented as CSS custom-property tokens
(colors, type scale, spacing, radii) in `src/styles/`:

- Light theme default; dark theme via `prefers-color-scheme` with a manual toggle
  (inline no-flash script + `localStorage`, ADR-001's only island).
- System font stack (no external fonts, NFR-04).
- Single accent token family derived from the Atlantic/Galicia identity, AA-contrast-checked in both themes.
- Photo as the only personal imagery; content structure carries the personality.

Variants B and C stay recorded here: a future re-skin is a token-level change and
requires a new ADR (not a silent style swap).

## Consequences

- AA contrast is achievable with token discipline; A11Y-01 checks both themes.
- The look stays neutral-professional; identity comes from content and accent.
- Any future "make it pop" request becomes a token exercise, not a rewrite.
