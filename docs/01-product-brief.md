# 01 — Product brief

## Problem

The professional identity of the site owner currently lives on rented platforms:
the personal domain `diegopalla.com` just redirects to a LinkedIn profile. There is
no owned, fast, accessible home that presents who he is, what he has built and how
to reach him — and no control over performance, accessibility or privacy there.

## Value proposition

A **personal hub under an owned domain**: a static, trilingual (EN/ES/GL) one-page
site that loads instantly, works for everyone (WCAG 2.2 AA), respects visitors
(no trackers, no third parties) and links out to the profiles that matter
(LinkedIn, GitHub). Copy lives in Markdown/TS files the owner can edit without
touching code.

## Primary users

- **Recruiters / hiring managers:** scan experience and skills in under a minute, jump to LinkedIn for the full history.
- **Clients / colleagues:** see the professional profile and current role at Plain Concepts, find GitHub.
- **The owner himself:** one canonical, editable, dependency-free presence he controls.

## MVP scope

- **Landing page** with anchor sections: hero/about, experience, projects, contact.
- **Trilingual content:** English (default at `/`), Spanish (`/es/`), Galician (`/gl/`), with a language switcher, `hreflang` and a localized 404.
- **Experience:** condensed professional timeline from the approved profile data (2005–present).
- **Projects:** cards from a content collection, each with description, tech and link (public projects only).
- **Contact:** external links only — LinkedIn, GitHub (Twitter/X when a handle exists). No e-mail on the site.
- **Profile photo** (owner-approved asset) and light/dark theme respecting the system preference.
- **SEO basics:** per-language metadata, Open Graph, `sitemap.xml`, `robots.txt`, favicon set.

## Out of scope (backlog, not MVP)

- Blog / articles and RSS.
- Analytics (even self-hosted).
- Downloadable CV PDF.
- Contact form or published e-mail.
- Details of private repositories (name-only references require explicit approval).

## Product principles

1. **Public by design, private by default:** the repo and site are public, but only the pre-approved personal facts from `04-content-and-data-policy.md` may appear anywhere.
2. **Performance is a feature:** static output, zero-JS baseline, no third-party requests.
3. **Accessibility is a gate, not garnish:** WCAG 2.2 AA verified with axe plus a manual checklist.
4. **Own your content:** copy in Markdown/TS files; components never hard-code text.
5. **Traceability:** every requirement maps to stories, tasks and tests (`02-specification.md`, `08-tasks.md`).
6. **Unattended-friendly:** decisions are frozen in docs/ADRs so micro-phases can run without interactive design choices.

## Constraints and assumptions

- Hosting is GitHub Pages on a **public repository** (free tier): this drives the data policy in `04-content-and-data-policy.md`.
- The domain is registered at a third-party registrar; its name, renewal date and pricing are deliberately **not published** (they live in the owner's private notes). DNS changes are manual, user-executed (`11-infrastructure.md`).
- The About copy is derived from the public LinkedIn profile and the owner's PDF export of 2026-12-07; the owner reviews the final copy in MF-02.
- Site copy is trilingual; the repository (code, docs, comments) is English-only (`docs/language.md`).

## Success metrics

- Site live at `https://www.diegopalla.com` with enforced HTTPS.
- Lighthouse ≥ 90 in Performance, Accessibility, Best Practices and SEO on `/`, `/es/` and `/gl/`.
- axe: 0 serious/critical violations on every language route.
- Zero third-party requests on page load; page weight of the landing under 500 KB.
- The owner can change any copy by editing a Markdown/TS file and redeploying without code changes.
