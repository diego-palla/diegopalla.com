# 02 — Specification

**Version:** 0.1 (Phase 0 draft) · **Depends on:** `01-product-brief.md`, `04-content-and-data-policy.md` · **Traceability:** `08-tasks.md`

## 1. User stories

| ID | Story |
| --- | --- |
| US-01 | As a visitor, I open `www.diegopalla.com` and see the English landing with hero, about, experience, projects and contact, so I know who Diego is in one screen-scroll. |
| US-02 | As a visitor who prefers Spanish or Galician, I switch language from the header and land on the same content at `/es/` or `/gl/`, with working anchors and metadata. |
| US-03 | As a recruiter, I scan the experience timeline and open the LinkedIn profile for the full history. |
| US-04 | As a developer/peer, I browse the project cards and reach the public links (GitHub, stores, live sites). |
| US-05 | As the owner, I edit copy in `src/content/` or `src/i18n/` files and the next build publishes it; I never need to touch components. |
| US-06 | As a visitor on any device or with assistive technology, the site is navigable by keyboard, readable at 200 % zoom and announces sections correctly. |

## 2. Functional requirements

| ID | Requirement | Acceptance criteria | Gates |
| --- | --- | --- | --- |
| FR-01 | Single landing page with anchor sections: `#about`, `#skills`, `#methodology`, `#experience`, `#projects`, `#hobbies`, `#contact` (skills, methodology and hobbies added by the owner's MF-07 scope, 2026-12-09) | All sections render on `/`, `/es/`, `/gl/` with an h1 + one h2 per section; anchors jump correctly; the in-page menu links every section (MF-07) | E2E-01 |
| FR-02 | Language switcher in the header linking the three localized routes | Switcher links resolve; current language is `aria-current`; anchors survive the switch | E2E-02 |
| FR-03 | Experience timeline built from the approved profile facts (see `05-information-architecture.md §4`) | Every entry renders role and organization in all three languages; the three newest entries also render period and location prominently (MF-07 compresses the older entries into a compact list that shows role, organization and start) | E2E-01 |
| FR-04 | Project cards from a content collection: title, description, tech, optional link | Approved projects render: the featured ones as cards and the rest in a compact list (MF-07 split); every external link resolves (or is a documented dead link pending review) | E2E-03 |
| FR-05 | Contact section with external links only: LinkedIn, GitHub, Twitter/X when a handle exists | Links are absolute, `rel="me"` where applicable, and no e-mail address appears anywhere in the site output | E2E-03, CONTENT-01 |
| FR-06 | Localized 404 page | Unknown URL returns 404 in the active language with a link home | E2E-04 |
| FR-07 | Per-language metadata: `title`, `description`, canonical, Open Graph, `hreflang` (+ `x-default`) | Meta is present and language-correct on the three routes; sitemap lists them | SEO-01 |
| FR-08 | Light/dark theme honoring `prefers-color-scheme` with a manual toggle, no flash of wrong theme | Toggle works with and without JS; colors invert; contrast stays AA in both themes | A11Y-01, E2E-01 |
| FR-09 | Profile photo with descriptive `alt`, optimized and lazy-loaded | Photo renders ≤ 100 KB in the build output; `alt` localized | E2E-01, LH-01 |

## 3. Non-functional requirements

| ID | Requirement | Target | Gates |
| --- | --- | --- | --- |
| NFR-01 | Accessibility | WCAG 2.2 AA: axe 0 serious/critical + manual checklist (keyboard, focus visible, headings, contrast, 24×24 px targets, 200 % zoom) | A11Y-01 |
| NFR-02 | Performance & quality | Lighthouse ≥ 90 in Performance, Accessibility, Best Practices, SEO on `/`, `/es/`, `/gl/` | LH-01 |
| NFR-03 | Zero-JS baseline | No framework runtime shipped; the only allowed islands are the theme toggle (and it degrades to CSS-only) | LH-01, review |
| NFR-04 | Privacy | No analytics, no cookies, no external fonts/CDNs, no third-party requests; theme persistence uses `localStorage` only | LH-01, CONTENT-01 |
| NFR-05 | Data policy | Only allowlisted personal facts (see `04-content-and-data-policy.md`) appear in repo, build output or deployed site | CONTENT-01 |
| NFR-06 | Build time | `npm run build` < 60 s on the CI runner | BUILD-01 |
| NFR-07 | Content ownership | No literal user-facing string inside components; copy lives in `src/content/**` or `src/i18n/**` | UNIT-01, review |
| NFR-08 | Repository language | English artifacts; site copy only under `src/content/**` and `src/i18n/**` | `scripts/language_guard.py --check` |

## 4. Acceptance scenario ownership

QA derives the concrete scenarios (files in `e2e/`, checks in `06-test-plan.md`)
**before** implementation and leaves them red; the Implementer turns them green
with unit tests; QA re-runs them independently to close the MF.

## 5. Out-of-scope confirmations

Blog, analytics, CV PDF, contact form, published e-mail and private-project
details are out of the MVP. Introducing any of them requires a spec change plus
user approval, and a new ADR when it alters frozen decisions.
