# 08 — Tasks

**Version:** 0.1 (Phase 0 draft) · **Traceability:** FR/NFR ids reference `02-specification.md`; gates reference `06-test-plan.md`

## MF-01 — Repo foundations and CI

| ID | Task | Acceptance criterion | Trace |
| --- | --- | --- | --- |
| T-001 | Initialize the git repository on branch `master` with the owner's local commit identity and the Phase 0 artifacts as the first commit | `git status` clean; `git log` shows one commit; identity verified | — |
| T-002 | Create the public GitHub repository `diego-palla/diegopalla.com` and push (with explicit user confirmation) | Repository URL reachable; branch `master` | — |
| T-003 | Astro 5 + TypeScript minimal project: `output: 'static'`, strict TS, empty landing placeholder | `npm ci && npm run build` green; `dist/` produced | BUILD-01 |
| T-004 | CI workflow `ci.yml` on `ubuntu-latest` + Node 22: `npm ci`, `astro check`, build, language guard | First CI run green | BUILD-01, LANG-01 |
| T-005 | Pages skeleton: `deploy-pages.yml` publishing the preview at `diego-palla.github.io/diegopalla.com` (the `public/CNAME` custom domain is deferred to MF-05 so the preview is not redirected) | Preview URL serves the placeholder | — |
| T-006 | `LICENSE` (MIT) + content copyright notice in README and site footer | Files present and referenced | — |
| T-007 | Port `scripts/language_guard.py` with `language-guard-allowlist.txt` (`src/content/**`, `src/i18n/**`) | `--check` green on the tree | LANG-01, NFR-08 |
| T-008 | README "Local development" section: `npm ci`, `npm run dev`, `npm run build`, `astro check`, gates list | Relative links verified | — |
| T-025 | Register the repository with the NAS `agentic-runner` (multi-project dispatch, vault-manager pending point 5) and run a safe no-op dispatch test (`confirm=false`, no push) | Runner accepts the project; safe dispatch result recorded; without credits the run is documented as preflight-blocked and real MFs stay local | — |

## MF-02 — Content and i18n

| ID | Task | Acceptance criterion | Trace |
| --- | --- | --- | --- |
| T-009 | Content collections: zod schemas for about/experience/projects per language; dictionaries `src/i18n/{en,es,gl}.ts` with enforced identical key sets | Build validates collections; missing key fails UNIT-01 | NFR-07 |
| T-010 | English copy for all sections (default route), drafted only from the allowlisted facts; owner reviews and may rewrite files | E2E-01 green on `/`; owner sign-off recorded in the MF report | FR-01, FR-03 |
| T-011 | Spanish and Galician translations (owner, native speaker, reviews Galician) | E2E-01 green on `/es/`, `/gl/`; owner sign-off | FR-01 |
| T-012 | i18n routing (ES at `/`, `/gl/`, `/en/`), language switcher with `aria-current`, anchors preserved, `hreflang` + `x-default` | E2E-02, SEO checks | FR-02, FR-07 |
| T-013 | Localized 404 page | E2E-04 | FR-06 |

**Status (2026-12-07, executed and green; owner copy review open on the closure PR):**

- [x] T-009 — `src/content.config.ts` (glob `about` + per-language `file()` collections), shared zod schemas in `src/schemas.ts`, typed dictionaries with identical key sets. UNIT-01 green (19/19) and BUILD-01 validates the collections. `id` fields added to timeline/project entries (Astro 5.18 `file()` requirement); all content fields transcribed exactly from `05 §4/§5`.
- [x] T-010 — English copy on `/`, strictly from the allowlist. E2E-01 green on `/`. Owner review happens at the closure-PR acceptance (non-interactive run; the review is the recorded sign-off channel).
- [x] T-011 — Spanish/Galician drafts on `/es/`, `/gl/`. E2E-01 green on both; the owner (native speaker) reviews the Galician (and Spanish) copy at the closure-PR acceptance.
- [x] T-012 — E2E-02 green (switcher, `aria-current`, anchors preserved with a 7-line inline enhancement; no-JS fallback verified), SEO-basics green (per-language title/description, canonical, `hreflang` + `x-default`).
- [x] T-013 — E2E-04 green: root `404.html` (EN, home link) plus localized `/es/404/` and `/gl/404/` (static-host limitation documented: GitHub Pages serves the root `404.html` for every unknown path).

## MF-03 — Design and theme

| ID | Task | Acceptance criterion | Trace |
| --- | --- | --- | --- |
| T-014 | Design tokens per ADR-005 (colors, type scale, spacing, radii) + light/dark themes with `prefers-color-scheme` and no-flash toggle; contrast AA in both themes | A11Y contrast checks; E2E-01 | FR-08, NFR-01 |
| T-015 | Layout: header/footer, sections, timeline and project cards, responsive breakpoints | E2E-01; manual responsive check recorded | FR-01, FR-04 |
| T-016 | Profile photo: copy from staging, optimize (≤ 100 KB), localized descriptive `alt`, lazy-load | E2E-01, LH-01 | FR-09 |

**Status (2026-12-08, executed and green; owner review items ride with the closure PR):**

- [x] T-014 — `src/styles/tokens.css` (light on `:root`, dark on `:root[data-theme="dark"]` + the `:root:not([data-theme])` `prefers-color-scheme` fallback, `color-scheme` per theme); no-flash inline head script; header toggle button + inline island (`aria-pressed`, `localStorage["theme"]`); 12 unit tests in `src/styles/tokens.test.ts` guard the token contract (AA pairs in both themes, dark-block sync, fluid type scale). QA's `design.spec.ts` verifies theme behavior × 2 schemes, no-JS fallback, localization, and **114 contrast measurements** (6 route×theme combos × 19 targets, min 5.79:1). WCAG 2.5.3 (Label in Name) defect found in QA's verification and fixed inside the MF: state-dependent accessible names (`theme.toggleLabelDark/Light`) containing the visible word, regression-guarded in the spec.
- [x] T-015 — `src/styles/base.css` restyled on the tokens (header, hero, timeline with accent markers, responsive `auto-fill` project grid, contact, footer, 404, skip link, `:focus-visible`); every pinned selector preserved (48 pre-existing E2E tests unchanged and green); 24×24 px targets and no horizontal overflow at 375 px and 640 px @2× (200 % zoom simulation) machine-verified; keyboard pass scripted by QA (11/11). Visual decisions riding with the closure PR: the `project-card--featured` accent border and overall design taste.
- [x] T-016 — the owner's staged photo does not exist in the run sandbox (non-interactive decision, recorded in `progress.md`): an abstract Atlantic placeholder (no human likeness, no embedded text; JPEG segments verified clean) is committed at `src/assets/diego-palla-profile.jpg` so the whole pipeline is verifiable; the owner swaps the real photo in at PR review — same path, no code change (`src/assets/README.md` documents it). Rendered via `astro:assets` `<Image>` (480 px, lazy, async decode, localized `hero.photoAlt`); emitted `diego-palla-profile.*.webp` = 3,158 bytes ≤ 100 KB; `BASE_PATH=/diegopalla.com` probe: asset URL correctly prefixed, canonical unchanged.

## MF-04 — Quality gates

| ID | Task | Acceptance criterion | Trace |
| --- | --- | --- | --- |
| T-017 | Vitest suite: dictionary completeness, collection invariants (no empty strings, link formats) | UNIT-01 green | NFR-07 |
| T-018 | Playwright E2E: E2E-01…04 on the three routes | Green in CI | FR-01…06 |
| T-019 | axe in Playwright: 0 serious/critical per route | A11Y-01 green | NFR-01 |
| T-020 | Lighthouse budgets ≥ 90 ×4 per route, wired to CI or recorded per MF | LH-01 green | NFR-02 |
| T-021 | SEO pack: per-language meta/OG, `sitemap.xml`, `robots.txt`, favicon set | SEO-01 green | FR-07 |

**Status (2026-12-08, executed and green; the closure PR carries the first CI execution):**

- [x] T-017 — dictionary completeness and the collection invariants (no empty strings; link formats restricted to the approved absolute-HTTPS URLs) already shipped in MF-02/03 (31 tests); MF-04 closes the wording gap with `src/i18n/links.test.ts` (3 tests: non-empty registry, only allowlisted absolute HTTPS hosts, no `mailto:`/`tel:` anywhere in the shipped copy). UNIT-01 green **34/34** in both `npm test` and the frozen `npm test -- --run` form, verified by the Implementer, QA and the orchestrator; now also wired into `ci.yml`.
- [x] T-018 — the Playwright suite (E2E-01…04 + SEO basics, 48 pre-existing tests) is green locally on the three routes: **97/97** including the 24 new MF-04 scenarios (Implementer twice, orchestrator and QA independently). CI wiring applied to `ci.yml` exactly as specified in `docs/06-test-plan.md §4` ("Unit tests" + "Playwright E2E and axe" steps after the build, gated by the change detection; `e2e/` and `public/` added to the code paths so spec- and asset-only PRs still verify). The first CI execution of the new steps is the closure-PR run; the owner merges after it is green.
- [x] T-019 — `e2e/a11y.spec.ts` (12 scenarios): axe via `@axe-core/playwright` reports **0 serious/critical — and 0 violations at any impact, 0 incomplete rules —** on `/`, `/es/`, `/gl/`; red-first evidence honestly recorded (the axe baseline was already green, like MF-03's layout checks; the red scenarios were the target-size failures). The machine-checkable subset of pending point 15 is locked too: every interactive control ≥ 24×24 px (the 8 link types QA measured got `base.css` hit areas; switcher/toggle already complied), non-text contrast (focus indicators, meaningful borders) ≥ 3:1 and text contrast in `:hover`/`:focus` states, in both themes × all routes.
- [x] T-020 — LH-01 recorded per MF (the task's sanctioned alternative to CI wiring, keeping the dependency tree untouched while the audit backlog is frozen until MF-06): committed dependency-free runner `scripts/lighthouse-gate.mjs` (Lighthouse 13.7.0 via `npx`, CHROME_PATH = the Playwright Chromium). Scores: orchestrator run `/` 99·100·100·100, `/es/` 100·100·100·100, `/gl/` 99·100·100·100; QA's run scored 100 in all twelve cells (run-to-run performance noise only). Every category ≥ 90 with margin.
- [x] T-021 — `@astrojs/sitemap` with a `/404` filter emits `sitemap-index.xml` → `sitemap-0.xml` listing exactly `https://www.diegopalla.com/`, `/es/`, `/gl/`; `public/robots.txt` (User-agent: *, empty Disallow, `Sitemap:` line); favicon set `public/favicon.svg` (geometric "dp" monogram in token colors, no human likeness) + `favicon-192.png`/`favicon-512.png`/`apple-touch-icon.png` generated by the committed `scripts/generate-favicons.mjs` (sharp, Astro's transitive dependency); Open Graph block in `BaseLayout.astro` gated behind `canonicalPath` (404 pages carry no OG, matching their no-canonical contract): `og:title/description/type/url/locale(+alternates)/image`, `og:image` = `public/og-image.jpg`, a byte-exact copy of the approved profile photo, `og:image:alt` = the localized `hero.photoAlt`. Favicon hrefs are BASE_URL-aware (`publicAssetPath()`), verified by the `BASE_PATH=/diegopalla.com` probe; 12 scenarios in `e2e/seo-pack.spec.ts` (9 red before implementation).

## MF-05 — Deploy and DNS

| ID | Task | Acceptance criterion | Trace |
| --- | --- | --- | --- |
| T-022 | Production Pages deployment from `master` via Actions, adding `public/CNAME` (`www.diegopalla.com`) at the cutover | Pages site configured with the custom domain | — |
| T-023 | Owner-executed DNS runbook at the registrar (CNAME `www`, apex A records or forward, TXT verification if requested, Enforce HTTPS) — documented in `11-infrastructure.md`, never executed by agents | `www.diegopalla.com` resolves over HTTPS | — |
| T-024 | Production verification: all gates re-run against `https://www.diegopalla.com`; final MF report | All gates green in production; `SECRET_SCAN=CLEAN`, `CONTENT_SCAN=CLEAN` | `06-test-plan.md §5` |

## MF-06 — Astro 7 upgrade

| ID | Task | Acceptance criterion | Trace |
| --- | --- | --- | --- |
| T-026 | Upgrade `astro` to the current 7.x (plus `@astrojs/check` and TypeScript; drop the pinned language-server override if it is no longer needed), fix breaking config/API changes, amend ADR-001 and `03-architecture.md` | `npm ci`, `astro check` and `npm run build` green on Astro 7 | NFR-02 |
| T-027 | Re-run the full gate suite on the three routes (UNIT-01, E2E-01…04, A11Y-01, LH-01, SEO-01) and fix regressions | All gates green | NFR-01, NFR-02, NFR-07 |
| T-028 | Clear the `npm audit` advisories (or document a residual with an owner decision) and refresh `package-lock.json` | No critical/high advisories, or a justified residual in `progress.md` | NFR-02 |
| T-029 | Redeploy production after the upgrade and re-verify `https://www.diegopalla.com` (DevOps) | Deploy green; production checks green; `SECRET_SCAN=CLEAN`, `CONTENT_SCAN=CLEAN` | `06-test-plan.md §5` |

## MF-07 — Design polish: palette, layout and sections

| ID | Task | Acceptance criterion | Trace |
| --- | --- | --- | --- |
| T-030 | Palette proposal: a full scale built from the current Atlantic green, with both models documented — (a) mixing green with a purple and a lavender as accents, or (b) separate selectable themes (green / purple-lavender). Contrast ratios per token. | Owner approves the palette and the model (before dispatch or at the PR review); ADR-005 amended if the frozen direction changes | FR-08, NFR-01 |
| T-031 | Apply the palette to `src/styles/tokens.css` (light + dark), keeping AA contrast in both themes and no flash on load | BUILD-01 green; contrast checks pass | FR-08, NFR-01 |
| T-032 | If separate themes win: theme selector beyond light/dark with persistence, `aria-current`, no-JS fallback and E2E coverage. If mixed accents win: assign accent roles and skip the selector. | E2E green for every theme; axe 0 violations | FR-08, NFR-03 |
| T-033 | Layout width and section differentiation: widen the main container (it feels narrow) while keeping every breakpoint responsive; give each section a differentiated background; compress the non-recent experience entries (only the last three stay prominent); split the projects into the recent ones and a compact "more projects" section. | No horizontal scroll at 320-1440 px; per-section visual review; E2E green | FR-04, FR-08 |
| T-034 | Navigation and contact: an in-page menu that reaches every section (accessible, keyboard, `aria-current`, responsive) and a floating contact menu with the contact links that makes sense (dismissible, no overlap). | Keyboard and axe green; anchors preserved | FR-02, FR-05 |
| T-035 | New content sections: skills / architectures / methodology / patterns (at least the owner's list: AI, SDD, DDD, Cloud, DevOps, Delivery, Expectation Management, Communication, Budget Management, Product Ownership, Business Context, Continuous Improvement, Agile, SCRUM, Lean, Feedback Culture, Clean Code, SOLID, YAGNI, Innovation) with diagrams and images consistent with the site style, plus a hobbies section. All copy in the three languages, only allowlisted facts (the owner provides the hobbies copy). | Owner reviews the copy; CONTENT-01 clean; axe/E2E green | FR-01, FR-03 |
| T-036 | Copy refinements: keep "Engineering Manager" in Spanish and Galician (do not translate it to "Responsable de Ingeniería" / "Responsable de Enxeñaría"); the short description drops ".NET architect" and mentions "SW & AI" somewhere; drop the Azure IoT Bootcamp (2019) from the education/about copy and from the allowlist of `04` once no content cites it. | Owner approves the copy in the three languages | FR-03 |
| T-037 | Visual verification and owner sign-off: screenshots per theme and route, Lighthouse and axe re-run, decisions recorded in `progress.md`. | All gates green; owner accepts the look | NFR-02 |

## MF-08 - Staging environment

| ID | Task | Acceptance criterion | Trace |
| --- | --- | --- | --- |
| T-023 | Create the public staging repository `diego-palla/webstg.diegopalla.com` with Pages enabled and set the custom domain `webstg.diegopalla.com` (owner-confirmed creation); the owner adds the DNS record (`webstg` CNAME to `diego-palla.github.io`) | Repository exists; `https://webstg.diegopalla.com` resolves | ADR-006 |
| T-024 | Staging deploy workflow in the staging repo: manual dispatch (plus an optional daily schedule), plain `git clone` of the `staging` branch (no cross-repo secret), build, `robots.txt` with `Disallow: /`, artifact with the `CNAME`, deploy to its own Pages | A dispatch deploys the staging branch without touching production | ADR-006, NFR-03 |
| T-025 | Staging mode in the site code: `PUBLIC_STAGING=true` renders the STAGING banner and the `noindex` meta on every route, with E2E coverage on a staging build; production builds are unchanged | Staging E2E green; production E2E still 204/204 | FR-07, NFR-03 |
| T-026 | `staging` branch convention in the main repo (created from `master`, manual updates) and the staging runbook in `11-infrastructure.md §6` | The runbook explains how to update and deploy staging | ADR-006 |
| T-027 | Verification: the staging URL serves the site with banner + noindex, production unaffected, language guard and content audit clean | All checks documented in `progress.md` | `06-test-plan.md` |

## MF-09 - Staging-first delivery workflow

| ID | Task | Acceptance criterion | Trace |
| --- | --- | --- | --- |
| T-028 | `staging` becomes the default branch; the ruleset targets `refs/heads/master` and `refs/heads/staging` explicitly (PR + `Build and language gates` on both) | An agent PR opens against `staging`; both branches are protected | ADR-007 |
| T-029 | Staging auto-deploy on every merge into `staging`: a workflow in the main repo dispatches the staging site deploy with a fine-grained token stored as an Actions secret (scope and policy documented in `04`/`11`) | Merging a PR into `staging` updates https://webstg.diegopalla.com within minutes | ADR-006, ADR-007 |
| T-030 | `promote` action (`workflow_dispatch`): with confirmation, open/merge the `staging` -> `master` PR after the required check using the same token, so the production deploy triggers; explicit `deploy-pages.yml` dispatch as a fallback | A dispatch promotes the current staging head to production | ADR-007 |
| T-031 | Revert flow for completed staging PRs: documented GitHub revert PRs (target `staging`, redeploy) and verified once; optional `revert` workflow with the PR number as input | Reverting a merged staging PR restores the previous staging site | ADR-007 |
| T-032 | End-to-end verification: agent PR -> staging -> staging site -> revert -> staging site -> promote -> production; update `11-infrastructure.md` and `progress.md` | The whole cycle is recorded step by step | `06-test-plan.md` |

**Status (2026-12-14, in-repo delivery executed and green; owner enablement pending):**

- [ ] T-028 - `ci.yml` now runs on push and pull requests for `master` and `staging` (QA contract green), so the required `Build and language gates` check exists on both branches. The default-branch switch to `staging` and the ruleset retarget to `refs/heads/master` + `refs/heads/staging` are owner-executed repository settings (no `gh` CLI or token in this run's sandbox): runbook in `11-infrastructure.md §7`.
- [x] T-029 - `.github/workflows/deploy-staging.yml`: a push to `staging` (or a manual dispatch) dispatches `deploy.yml` in `diego-palla/webstg.diegopalla.com` with the `STAGING_DEPLOY_TOKEN` secret; concurrency group, read-only `GITHUB_TOKEN`, and no production reference. Static contract verified by `e2e/mf09.spec.ts`; the live dispatch is part of T-032.
- [x] T-030 - `.github/workflows/promote.yml`: a confirmed manual dispatch opens or reuses the `staging` -> `master` PR, watches the checks and merges with `--match-head-commit`; `force_deploy` dispatches `deploy-pages.yml` as the fallback (ADR-007 decision 3). Static contract verified; the live promotion is part of T-032.
- [x] T-031 - `.github/workflows/revert-staging.yml` (the optional automation) plus the documented GitHub UI revert flow: it validates a merged staging PR, creates `revert/pr-<n>` from the staging head, reverts the commit (merge commits with `-m 1`, squash commits directly) and opens the PR against `staging`; it never writes `staging`. The commit identity is derived at runtime from the token user's GitHub noreply alias, so no personal address is committed. Static contract verified; the live revert is part of T-032.
- [ ] T-032 - End-to-end cycle (agent PR -> staging -> staging site -> revert -> staging site -> promote -> production): the step-by-step checklist is in `11-infrastructure.md §7`. It needs the owner-created secret and the branch settings, so it is owner-executed after the merge and recorded in `progress.md`.

**Status (2026-12-09, executed and green; owner review rides with the closure PR):**

- [x] T-030 — Palette proposal resolved non-interactively to **model (a) mixed accents** (decision log + ADR-005 amendment): the Atlantic green stays primary, a purple (`--color-accent-2`) joins as text-safe secondary emphasis, and lavender (`--color-accent-3`) plus a green tint (`--color-accent-soft`) are decorative-only; both models are documented in ADR-005 and the measured per-token contrast table lives in `tokens.css` (lowest pair 5.21:1, light accent on surface-alt). Model (b) stays available as a future ADR-level re-skin. The owner's approval is the closure-PR merge (progress.md pending point 18).
- [x] T-031 — Tokens applied in all three blocks (light, dark, zero-JS dark fallback; the sync is unit-checked); AA verified three ways: `tokens.test.ts` (fg×bg pairs × both themes), the E2E computed-style matrix (31 targets × 6 route×theme combos) and axe. The no-flash bootstrap is untouched.
- [x] T-032 — Mixed accents won, so accent roles were assigned and the selector skipped (the task's own branch): accent = links/focus/timeline; accent-2 = cluster titles; accent-3/soft = decorative diagrams only — "never a text color" is enforced by a unit guard and an E2E probe.
- [x] T-033 — `--container-max` 52rem → 72rem; hero + seven sections wrapped in `.container`; full-bleed `.band`/`.band--tint` sections alternate opaque backgrounds (`#skills`, `#experience`, `#hobbies` tinted). Experience: 3 prominent timeline entries + 10 compact rows (role · org · start; start-only period QA-adjudicated for row identity — see the decision log). Projects: 3 featured cards + 5 compact rows. No horizontal scroll at 320/375/768/1024/1440 px, E2E-verified per route.
- [x] T-034 — `nav.section-nav` (7 anchors, ≥24 px targets, keyboard focus, `aria-current="true"` via a scroll/hash inline enhancement; no-JS fallback verified) and the `details`-based floating contact menu (native toggle without JS; Escape + outside-click with JS; panel fits 320/375/1280 px and never covers the summary). Both landing-only — absent from the 404s, spec-pinned. axe 0 violations.
- [x] T-035 — New `#skills` / `#methodology` sections (clusters from `skills.<lang>.json`: the owner's 20-item list verbatim and language-neutral; one decorative token-colored `svg.diagram` each) and `#hobbies` (from `hobbies.<lang>.md`, drafted from the already-allowlisted football-coaching facts — non-interactive decision, owner reviews at the PR). The new skills/practices row was added to `04 §2` in the same changeset. CONTENT-01 clean.
- [x] T-036 — ES/GL keep "Engineering Manager" (header, site title, summary, about paragraph, timeline entry, meta description); the hero tagline drops ".NET architect" and carries "SW & AI" in the three languages; the Azure IoT Bootcamp is dropped from the about copy and from the `04 §2` allowlist (no content cites it — grep-verified); unit guards lock all three refinements.
- [x] T-037 — Machine verification green (E2E 204/204 incl. axe 0 violations, Lighthouse ≥ 93 in every category on every route, screenshots per route × theme committed under `docs/reviews/mf-07/`); decisions recorded in `progress.md`. The owner's visual acceptance rides with the closure PR — merging it is the recorded sign-off, as in MF-03/04.
