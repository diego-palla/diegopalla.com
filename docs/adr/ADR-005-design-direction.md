# ADR-005 — Design direction: "Atlantic minimal" (variant A)

**Status:** accepted (Phase 0, 2026-12-07); amended 2026-12-09 (MF-07 mixed-accent palette — see the amendment section) · **Scope:** visual design · **Veto window:** before MF-03 runs; the MF-07 palette amendment rides with the MF-07 closure PR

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

## Amendment (MF-07, 2026-12-09): mixed-accent palette

The owner's MF-07 scope instruction (recorded in `docs/progress.md`, decision
log 2026-12-08/09) asked for "a full scale built from the current Atlantic
green" with a decision between two models: **(a)** mixing the green with a
purple and a lavender as accents, or **(b)** separate selectable themes
(green / purple-lavender). The non-interactive MF-07 run resolved the pending
decision to **model (a)** — the smaller change to this ADR's frozen mechanism:

- The **light/dark toggle, no-flash bootstrap and zero-JS fallback stay
  untouched** (no theme selector is introduced; T-032's "assign accent roles
  and skip the selector" path).
- The "single accent color" clause is superseded by an accent **family**:
  `--color-accent` (Atlantic teal, primary: links, focus, timeline markers),
  `--color-accent-2` (purple, text-safe secondary emphasis), and the
  decorative `--color-accent-3` (lavender) / `--color-accent-soft` (green
  tint) — the last two are never used as text color or as a background behind
  text. `--color-surface-alt` (a neutral-lavender paper / lifted ink) tints
  the alternating full-bleed section bands.
- Measured WCAG contrast (T-030, per token, both themes, against all three
  surfaces): lowest pair 5.21:1 (light `accent` on `surface-alt`); the full
  table is maintained in `src/styles/tokens.css` and enforced by
  `tokens.test.ts` (unit) plus the E2E contrast matrix (AA in both themes).
- Full green scale + lavender remain available for a future model (b)
  re-skin: that would be a new ADR, as recorded below.

This amendment rides with the MF-07 closure PR: merging it is the owner's
recorded approval of model (a); rejecting it reopens the palette decision
without touching the rest of the MF (the tokens are isolated in
`tokens.css`).

## Consequences

- AA contrast is achievable with token discipline; A11Y-01 checks both themes.
- The look stays neutral-professional; identity comes from content and accent.
- Any future "make it pop" request becomes a token exercise, not a rewrite.
- MF-07 onwards the accent is a family (green primary, purple/lavender
  secondary and decorative), not a single color; a selectable-theme re-skin
  (model (b)) still requires a new ADR.
