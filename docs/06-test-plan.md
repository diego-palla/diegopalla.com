# 06 — Test plan

**Version:** 0.1 (Phase 0 draft) · **Depends on:** `02-specification.md` · **Ownership:** QA owns `e2e/**`; the Implementer owns unit tests; DevOps owns CI wiring

## 1. Strategy

A static site has no backend surface, so the test effort concentrates on what the
visitor actually gets: the rendered routes in the three languages, the links,
the accessibility tree and the performance budgets. QA writes every E2E spec
**before** the implementation exists and leaves it red; unit tests guard the
content invariants that would otherwise fail silently (dictionary completeness,
collection schemas).

## 2. Gates

| Gate | What | Command / tool | Blocking |
| --- | --- | --- | --- |
| BUILD-01 | Type check + production build | `astro check && npm run build` | every MF |
| UNIT-01 | Dictionary completeness + collection schema invariants | `npm test -- --run` (Vitest) | MF-02+ |
| E2E-01 | `/`, `/es/`, `/gl/` render all sections and anchors | Playwright | MF-02+ |
| E2E-02 | Language switcher preserves route and anchor, `aria-current` correct | Playwright | MF-02+ |
| E2E-03 | Every external link resolves (LinkedIn, GitHub, project URLs) | Playwright + manual review of dead links | MF-02+ |
| E2E-04 | 404 page localized with home link | Playwright | MF-02+ |
| A11Y-01 | axe on the three routes: 0 serious/critical | Playwright + `@axe-core/playwright` | MF-04+ |
| LH-01 | Lighthouse ≥ 90 in Performance / Accessibility / Best Practices / SEO on `/`, `/es/`, `/gl/` | Lighthouse CI (or the browser skill, recorded in the report) | MF-04+ |
| SEO-01 | Per-language `title`/`description`, canonical, OG, `hreflang`+`x-default`, `sitemap.xml`, `robots.txt`, favicon | Playwright assertions + manual check | MF-04+ |
| LANG-01 | Repository language policy | `python scripts/language_guard.py --check` | MF-01+ |
| CONTENT-01 | Secret + personal-data scan of the tree and the diff | `public-content-audit` skill | **every MF** |

## 3. Manual accessibility checklist (WCAG 2.2 AA subset)

Repeated each MF that touches markup (recorded in the MF report):

- [ ] Full keyboard navigation, skip link, visible focus.
- [ ] Heading hierarchy: one h1, h2 per section, no skipped levels.
- [ ] Contrast ≥ 4.5:1 in light **and** dark themes (spot-check tokens).
- [ ] Interactive targets ≥ 24×24 px; 200 % zoom does not break layout.
- [ ] `lang` attribute per route; alt texts localized and meaningful.
- [ ] Reduced motion honored (no large animations in the MVP by design).

## 4. CI wiring

- **`ci.yml`** (DevOps, MF-01): on push/PR to `master` and `staging` (staging-first delivery, MF-09) - `npm ci`, BUILD-01, LANG-01, UNIT-01 (from MF-02), Playwright + axe (from MF-04), on GitHub-hosted `ubuntu-latest` with Node 22. Change-aware: when a push/PR only touches docs, ADRs or other non-code files, the build steps are skipped but **LANG-01 always runs** (the job always reports, because `Build and language gates` is a required check on both protected branches).
- **`deploy-pages.yml`** (DevOps, MF-01 skeleton, production in MF-05): builds and publishes the production Pages artifact from `master` after the CI gates pass.
- **`deploy-staging.yml`** (MF-09): on every push to `staging`, dispatches the staging site deploy (the staging repository publishes the branch; ADR-006/ADR-007).
- **`promote.yml`** / **`revert-staging.yml`** (MF-09, manual): promote the `staging` head to `master` through a PR, or open a revert PR back to `staging` (ADR-007; runbooks in `11-infrastructure.md §7`).
- **`lighthouse.yml`** (MF-04, **manual only**): `workflow_dispatch` pipeline that runs `scripts/lighthouse-gate.mjs` against the local preview (default) or a deployed URL. LH-01 is not enforced on every push by owner decision (2026-12-08).
- Lighthouse runs against the preview deployment or the local production build; the scores are recorded in the MF report (LH-01 is a gate from MF-04).
- No secret value lives in this repository; the only Actions secret is `STAGING_DEPLOY_TOKEN`, referenced by name and documented in `04 §4` and `11 §7` (CONTENT-01).

## 5. Definition of "site done" (MF-05 exit)

All gates green in **production** (`https://www.diegopalla.com`): E2E-01…04,
A11Y-01, LH-01, SEO-01 re-run against the deployed site, plus `CONTENT_SCAN=CLEAN`
and `SECRET_SCAN=CLEAN` over the final tree.
