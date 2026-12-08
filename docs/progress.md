# Implementation progress

**Global status:** Phase 0 approved by the user on 2026-12-07. MF-01 executed and green the same day and its closure PR merged (`mf-01/closure`, plus `chore/vscode-workspace` and `docs/mf-06-plan`): repository public, Astro skeleton building, CI green, Pages preview live, license and language guard in place. **MF-02 (Content and i18n) executed and green on 2026-12-07** (non-interactive run): trilingual content collections + dictionaries, EN default at `/` with `/es/` and `/gl/` routes, switcher with anchor preservation, canonical/hreflang, localized 404; gates BUILD-01 · UNIT-01 · E2E-01…04 · SEO-basics · LANG-01 · CONTENT-01 all green, verified independently by QA and the orchestrator; closure PRs #6 (implementation) and #7 (QA e2e suite) merged by the owner, which also resolved the `e2e/` placement limitation. **MF-03 (Design and theme) executed and green on 2026-12-08** (non-interactive run, authorized by the owner's explicit `Run MF-03` instruction): ADR-005 "Atlantic minimal" tokens, light/dark themes with no-flash toggle and zero-JS CSS fallback, full layout restyle, WCAG 2.5.3 Label-in-Name fix, profile-photo pipeline with a documented placeholder; gates BUILD-01 · UNIT-01 (31/31) · E2E 73/73 (incl. the 19-then-red design scenarios) · AA contrast (114 measurements, both themes) · LANG-01 · CONTENT-01 all green, verified independently by QA and the orchestrator. The owner merged the MF-03 closure PR #8 (the recorded acceptance channel — design, ES/GL UI copy and visual details accepted) and PR #9, which replaced the placeholder with the **real profile photo** (review items (a)–(c) resolved). **MF-04 (Quality gates) executed and green on 2026-12-08** (non-interactive run, authorized by the owner's explicit `Run MF-04` instruction): UNIT-01 34/34 wired into CI, E2E 97/97 (73 pre-existing + 24 new scenarios) wired into CI, axe 0 violations at any impact on the three routes, Lighthouse ≥ 90 ×4 per route (recorded 99–100), SEO pack complete (sitemap with exactly the three landing URLs, robots.txt, favicon set, Open Graph); the strict 24×24 target rule closed pending point 15. Changes are staged in the working tree for the closure PR (no commit — the owner's workflow opens the PR, whose CI run is the first execution of the new test steps). Next: **MF-05 (Deploy and DNS)** after the owner approves MF-04.

> This file is updated at the end of each micro-phase. Do not mark `[x]` without green gates.

| MF | Name | Status | Date | Gates | Notes |
| --- | --- | --- | --- | --- | --- |
| MF-01 | Repo foundations and CI | [x] | 2026-12-07 | BUILD-01 ✅ · LANG-01 ✅ · CONTENT-01 ✅ (`SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN`) · CI green · Pages preview live | T-001…T-008 done; T-025 safe no-op dispatch green (no PR); closure PR merged 2026-12-07 |
| MF-02 | Content and i18n | [x] | 2026-12-07 | BUILD-01 ✅ · UNIT-01 ✅ (19/19) · E2E-01…04 ✅ + SEO-basics ✅ (19/19) · LANG-01 ✅ · CONTENT-01 ✅ (`SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN`) | T-009…T-013 done; owner copy review rides with the closure PR; `e2e/` blocked from the tree by the sandbox (delivered via the run mirror) |
| MF-03 | Design and theme | [x] | 2026-12-08 | BUILD-01 ✅ · UNIT-01 ✅ (31/31) · E2E ✅ (73/73: 48 pre-existing + 25 design, incl. AA contrast 114 measurements both themes) · LANG-01 ✅ · CONTENT-01 ✅ (`SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN`) | T-014…T-016 done; WCAG 2.5.3 toggle fix landed inside the MF; profile photo rides with a documented placeholder pending the owner's real photo at PR review |
| MF-04 | Quality gates | [x] | 2026-12-08 | BUILD-01 ✅ · UNIT-01 ✅ (34/34) · E2E ✅ (97/97: 73 pre-existing + 24 new) · A11Y-01 ✅ (axe 0 violations at any impact × 3 routes) · LH-01 ✅ (≥ 90 ×4 ×3 routes, recorded 99–100) · SEO-01 ✅ (full pack) · LANG-01 ✅ · CONTENT-01 ✅ (`SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN`) | T-017…T-021 done; CI wiring applied (`ci.yml`), first execution on the closure PR; `npm audit` unchanged (5, pending point 10); LH recorded per MF via the committed runner |
| MF-05 | Deploy and DNS | [ ] | — | — | — |
| MF-06 | Astro 7 upgrade | [ ] | — | — | Planned after MF-05 (owner decision 2026-12-07) |
| MF-07 | Design polish: palette | [ ] | — | — | Planned after MF-06. Owner likes the current dark green and the green interplay; pending decision: mix green with a purple and a lavender, or split them into separate selectable themes. Not to be implemented until requested |

## MF-01 gate evidence (2026-12-07)

| Gate | Command / check | Result |
| --- | --- | --- |
| BUILD-01 | `npm ci` · `npx astro check` · `npm run build` | ✅ 0 errors · 1 page built |
| LANG-01 | `python scripts/language_guard.py --check` | ✅ `LANGUAGE_GUARD=OK allowed=2` |
| CONTENT-01 | `public-content-audit` (tree scan) | ✅ `SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN` |
| CI | GitHub Actions `CI` (first push, 2026-12-07) | ✅ success |
| Pages | `Deploy to GitHub Pages` (rerun after enabling Pages) | ✅ preview serves the placeholder |
| T-025 | Safe dispatch `confirm=false` on `agentic-runner` (2026-12-07) | ✅ checkout + protected paths + image verified; no MF run, no PR |

## MF-02 gate evidence (2026-12-07)

Verified twice: by the QA subagent and independently re-run by the orchestrator
(all commands executed in the run mirror `/tmp/opencode/mf02`, a writable clone
of this repository — see the decision log; the synced tree is byte-identical,
checksums recorded in the MF report). The orchestrator's own runs:

| Gate | Command / check | Result |
| --- | --- | --- |
| BUILD-01 | `npm ci` · `npm run check` · `npm run build` | ✅ 0 errors/0 warnings · 6 pages built (3 landings, 3 not-found) · `BASE_PATH=/diegopalla.com` probe: internal links prefixed, canonical/hreflang stay on the production origin |
| UNIT-01 | `npm test` and the frozen form `npm test -- --run` | ✅ 19/19 both forms |
| E2E-01…04 | `npx playwright test -c e2e/playwright.config.ts` (Chromium headless) | ✅ 19/19: E2E-01 3/3 (sections, 13-entry timeline, 8 project cards, contact/footer), E2E-02 5/5 (switcher, `aria-current`, anchor preservation + no-JS fallback), E2E-03 3/3 (approved external-link set, no `mailto:`/`tel:`), E2E-04 4/4 (root 404 + localized `/es/404/`, `/gl/404/`), SEO-basics 4/4 |
| LANG-01 | `python scripts/language_guard.py --check` | ✅ `LANGUAGE_GUARD=OK allowed=2` (re-verified on the real tree after the sync-back and staging) |
| CONTENT-01 | `public-content-audit` (tree + build output + diff adjudication) | ✅ `SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN`; only sensitive-word occurrences are the pre-existing `secrets:` context reference in `deploy-pages.yml` and the skill's own pattern docs (no values) |
| Manual a11y spot-check (`06 §3`) | skip link + visible focus, heading structure (machine-verified by E2E), `lang` per route, no images/animations yet | ✅ as far as unstyled MF-02 markup goes; contrast relies on browser defaults (~21:1) until MF-03 tokens; the checklist repeats in MF-03 |

## MF-03 gate evidence (2026-12-08)

Verified twice: by the QA subagent and independently re-run by the orchestrator
(all commands executed in `/workspace`, which is writable again in this
sandbox — no run mirror was needed this time; the Chromium environment was
re-staged per the MF-02 approach). The orchestrator's own runs:

| Gate | Command / check | Result |
| --- | --- | --- |
| BUILD-01 | `npm run check` · `npm run build` | ✅ 0 errors/0 warnings/0 hints (32 files) · 6 pages · 1 optimized image · ~8.7–10.5 s (< 60 s, NFR-06) · `BASE_PATH=/diegopalla.com` probe: hero image URL correctly base-prefixed, asset emitted at `dist/_astro/`, canonical stays on the production origin |
| UNIT-01 | `npm test` and the frozen form `npm test -- --run` | ✅ 31/31 both forms (19 pre-existing + 12 new in `src/styles/tokens.test.ts`) |
| E2E (full) | `npx playwright test -c e2e/playwright.config.ts` | ✅ 73/73: 48 pre-existing tests unchanged and green + 25 design scenarios (`e2e/design.spec.ts` + `e2e/contrast.ts`) |
| Red-first evidence | same command, before implementation | ✅ 19 failed / 6 passed — theme × 2 schemes, toggle, no-JS fallback, localization, AA contrast 6/6, photo 5/5, 24×24 targets 3/3; the 6 baseline-compatible layout checks were already green |
| AA contrast (MF-03 subset of A11Y-01) | `design.spec.ts` computed-style WCAG math | ✅ 114 measurements (3 routes × 2 themes × 19 targets), all ≥ 4.5:1, minimum 5.79:1 (links, light theme); dependency-free by design — full axe stays with MF-04 (T-019) |
| WCAG 2.5.3 (Label in Name) | QA verification finding, fixed inside the MF | ✅ toggle accessible names are state-dependent (`theme.toggleLabelDark/Light`) and contain the visible word case-insensitively; SSR output verified on the three routes; regression-guarded in the spec |
| Photo budget (FR-09) | emitted asset + JPEG segment parse | ✅ `dist/_astro/diego-palla-profile.*.webp` = 3,158 bytes ≤ 100 KB; placeholder source 8,487 bytes, valid progressive JPEG, DQT/DHT/SOF2/SOS only — no COM/APPn text segments |
| Manual a11y (`06 §3`) | QA scripted pass + spec assertions | ✅ keyboard/skip-link/focus 11/11 (scratch script), one h1 + h2 per section, `lang` per route, localized alts, targets ≥ 24×24, no horizontal overflow at 375 px and 640 px @2×, no motion declarations (reduced motion honored by absence); review notes for the owner: screen-reader announcements, real-zoom text rendering, paint-timing flash, the real photo, visual taste |
| LANG-01 | `git add -A` + `python scripts/language_guard.py --check` | ✅ `LANGUAGE_GUARD=OK allowed=2` (re-run with the new files staged) |
| CONTENT-01 | `public-content-audit` (tree + build output + diff adjudication) | ✅ `SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN`; sensitive-word occurrences adjudicated benign: the pre-existing `id-token:` permission in `deploy-pages.yml` and a design-token function parameter in `tokens.test.ts` |

## MF-04 gate evidence (2026-12-08)

Verified by the Implementer, the QA subagent and independently re-run by the
orchestrator (all commands executed in `/workspace`; the sandbox already carried
the Chromium system libraries and fonts this time, so the MF-02/03 `.deb`
staging was not needed). The orchestrator's own runs, on the final tree that
includes the orchestrator-owned `ci.yml` wiring and `scripts/lighthouse-gate.mjs`:

| Gate | Command / check | Result |
| --- | --- | --- |
| Red-first | `npm run test:e2e` before implementation (QA's scenarios, re-run by the orchestrator) | ✅ 12 failed / 85 passed of 97: 9 SEO-pack (sitemap/robots/favicon/OG missing) + 3 target-size (8 controls < 24 px per route); pre-existing 73 all green; axe baseline honestly green at red time (0 violations any impact) |
| BUILD-01 | `npm run check` · `npm run build` | ✅ 0 errors/0 warnings/0 hints (36 files) · 6 pages + sitemap-index.xml/sitemap-0.xml in 7.9–8.4 s (< 60 s, NFR-06); hero asset 10,002 B ≤ 100 KB with the **real photo** (first measurement since PR #9) |
| UNIT-01 | `npm test` and the frozen form `npm test -- --run` | ✅ 34/34 both forms (31 pre-existing + 3 new in `src/i18n/links.test.ts`) |
| E2E (full) | `npx playwright test -c e2e/playwright.config.ts` | ✅ 97/97: 73 pre-existing unchanged + 24 new (`e2e/a11y.spec.ts` 12 + `e2e/seo-pack.spec.ts` 12); home 15 · i18n 6 · links 9 · not-found 9 · seo 9 · design 25 · a11y 12 · seo-pack 12 |
| A11Y-01 | axe via `@axe-core/playwright` inside the suite | ✅ 0 violations of any impact, 0 incomplete rules on `/`, `/es/`, `/gl/`; plus non-text contrast ≥ 3:1 (focus indicators, meaningful borders), hover/focus text ≥ 4.5:1, every control ≥ 24×24 px, both themes × all routes |
| LH-01 | `npx astro preview` + `CHROME_PATH=<playwright chromium> node scripts/lighthouse-gate.mjs` (Lighthouse 13.7.0) | ✅ every category ≥ 90 on every route: `/` 99·100·100·100, `/es/` 100·100·100·100, `/gl/` 99·100·100·100 (QA's run scored 100 in all twelve cells; performance 99↔100 is run-to-run noise) |
| SEO-01 | `e2e/seo-pack.spec.ts` + `dist/` inspection | ✅ sitemap index → `sitemap-0.xml` with exactly the 3 production landing URLs (no 404 routes); `robots.txt` (User-agent: *, empty Disallow, `Sitemap:` line); favicon set served with correct content types; OG complete and language-correct per route; 404 HTML carries no canonical/hreflang/og (a raw `grep hreflang` on it only matches the switcher anchors, present site-wide since MF-02); `og-image.jpg` byte-identical to the approved photo |
| BASE_PATH probe | `BASE_PATH=/diegopalla.com npm run build` | ✅ favicon/apple-touch hrefs base-prefixed; canonical/`og:url`/`og:image` stay on the production origin; recorded quirk: the sitemap integration appends the base to its URLs in that mode (`https://www.diegopalla.com/diegopalla.com/…`) — preview-deployment-only artifact, superseded when MF-05 replaces the preview with the production deployment |
| Manual a11y (`06 §3`) | QA scripted pass on the final build | ✅ 63/63: keyboard 14 stops/route with skip link first and visible 3 px focus; heading hierarchy; contrast min 5.79:1 both themes; all targets ≥ 24×24; no horizontal overflow at 375/640 px @2×; `lang` + localized alts; 0 animations/transitions |
| LANG-01 | `git add -A` + `python scripts/language_guard.py --check` | ✅ `LANGUAGE_GUARD=OK allowed=2` (re-run with all MF-04 files staged) |
| `npm audit` | `npm audit` | ✅ count unchanged: 5 (1 low, 3 high, 1 critical) with `@axe-core/playwright` and `@astrojs/sitemap` added — the advisory backlog stays frozen for MF-06 (pending point 10) |
| CONTENT-01 | `public-content-audit` (tracked tree + working tree + build output + diff adjudication) | ✅ `SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN`; keyword occurrences: only the four pre-adjudicated files (counts unchanged); no new URLs in the diff beyond the allowlisted site facts and standards namespaces |

## Decision log

| Date | Decision |
| --- | --- |
| 2026-12-07 | Stack: Astro 5 + TypeScript, static output, zero-JS baseline, Node 22 (ADR-001) |
| 2026-12-07 | Hosting: GitHub Pages from the public repo `diego-palla/diegopalla.com`, deployed by Actions; DNS stays at the registrar (ADR-002) |
| 2026-12-07 | Site copy trilingual: English (default at `/`), Spanish (`/es/`), Galician (`/gl/`), hreflang + switcher (ADR-003, amended at the review) |
| 2026-12-07 | Public repository with a personal-data allowlist; personal e-mails and phone numbers never committed; `public-content-audit` gate in every MF (ADR-004, `docs/04-content-and-data-policy.md`) |
| 2026-12-07 | Design direction A "Atlantic minimal" frozen: light-first, dark-mode toggle, sans typography, single accent (ADR-005) |
| 2026-12-07 | Contact section: external links only (LinkedIn, GitHub; Twitter/X pending handle); no e-mail on the site |
| 2026-12-07 | No analytics, no cookies, no third-party requests in the MVP |
| 2026-12-07 | License: code MIT, site content © Diego Palla; the commit identity is configured locally by explicit user choice and never committed |
| 2026-12-07 | Simplified roles: orchestrator + qa + implementer; devops only in MF-01/MF-05; no separate security role (the orchestrator runs the audit skill) |
| 2026-12-07 | Content sourcing: public LinkedIn profile + owner-provided PDF export (2026-12-07); profile photo staged outside the repo until MF-03 |
| 2026-12-07 | MF execution local-first; NAS `agentic-runner` integration deferred until credits exist |
| 2026-12-07 (review) | Design variant A confirmed; ADR-005 veto window closed |
| 2026-12-07 (review) | Default language changed to English at `/` (supersedes the draft's Spanish root); ADR-003 rewritten before approval |
| 2026-12-07 (review) | Private projects (`vault-manager`, `agentic-runner`) excluded from MVP content; name-only references would need a new explicit approval |
| 2026-12-07 (review) | No Twitter/X link in the MVP; reopens when the owner provides a handle |
| 2026-12-07 (review) | The owner (native speaker) reviews the Galician copy during MF-02 acceptance |
| 2026-12-07 (review) | Tenure figure approved: **20 years** in IT (supersedes the export's "17") |
| 2026-12-07 (review) | Domain renewal kept as an operational reminder tracked in the owner's private notes (never in this repo); registrar operations are user-only |
| 2026-12-07 (review) | NAS `agentic-runner` integration **promoted to MF-01 as T-025** (multi-project pilot, vault-manager pending point 5); safe no-op dispatch, preflight-blocked without credits |
| 2026-12-07 (correction) | Registrar data (provider, renewal date, pricing) removed from every repository artifact; added to the forbidden list of `04`; details live only in the owner's private notes outside the repo. Caught pre-git-init: no exposure |
| 2026-12-07 (MF-01) | `public/CNAME` deferred to MF-05: a deployed CNAME redirects the Pages preview to the custom domain before DNS exists (owner-approved T-005 amendment) |
| 2026-12-07 (MF-01) | Language guard: the allowlist is limited to the translation paths (`src/content/**`, `src/i18n/**`); the heuristic ignores the EN/ES language codes and no longer flags accents alone (proper nouns in English docs) — owner directive |
| 2026-12-07 (MF-01) | Repository hardened (owner-approved): `master` ruleset (pull request required, `Build and language gates` check, no force-push or deletion, no bypass), secret scanning + push protection enabled, PR creation limited to collaborators |
| 2026-12-07 (MF-01) | Every change lands through a pull request from now on; the owner merges (direct pushes to `master` discontinued after the initial MF-01 push) |
| 2026-12-07 (MF-01) | CI is change-aware: build/check run only when code, config or workflows change; the language guard always runs (docs and ADRs included); docs-only pushes do not redeploy Pages |
| 2026-12-07 (tooling) | VS Code workspace config added (`.vscode/`: launch configs for the Astro dev server and the language guard, tasks for the gates, recommended extensions, settings) and documented in the README |
| 2026-12-07 | Astro 7 upgrade approved as **MF-06**, a new final micro-phase after MF-05 (ADR-001 amended) |
| 2026-12-08 | **MF-07 (design polish: palette)** added at the end of the queue, after MF-06: the owner likes the Atlantic green scale; the palette decision (green + purple/lavender mixed vs separate selectable themes) stays pending and is recorded in the MF-07 row |
| 2026-12-07 (MF-01) | MF-01 closure merged (PR #1); MF-02 authorized by the owner's explicit run instruction (non-interactive run) |
| 2026-12-07 (MF-02) | Sandbox constraint recorded: `/workspace` is root-owned for the run user, so new top-level entries (`node_modules/`, `e2e/`, root configs) cannot be created there; all npm/browser gates ran in the writable mirror clone `/tmp/opencode/mf02` and the deliverables were synced back byte-identically. The QA-owned `e2e/` (7 files) stays blocked from the tree root: it is delivered from the mirror with a checksum manifest and the PR workflow copies it in (`cp -a /tmp/opencode/mf02/e2e /workspace/`). Not a repository defect — an environment limitation of this run only |
| 2026-12-07 (MF-02) | Anchor preservation (ADR-003) implemented as a 7-line dependency-free inline script (`is:inline`, no framework island): fragments never reach the server, so this is the only mechanism that can satisfy it; without JS the switcher links still resolve to the localized routes (NFR-03 read as: "islands" = hydrated framework components, not progressive enhancement) |
| 2026-12-07 (MF-02) | Localized 404: root `404.html` (EN, GitHub Pages serves it for every unknown path) + per-language fallbacks at the directory routes `/es/404/` and `/gl/404/` (Astro 5 only special-cases the root 404 to `404.html` — verified empirically); the docs require "per-language fallback", not a filename |
| 2026-12-07 (MF-02) | Editorial decisions inside the approved facts: periods rendered as `YYYY-MM – <localized present>`; locations verbatim in all languages (incl. unaccented "Dublin"); "MN program Software de gestión" untranslated (proper noun); roles translated in es/gl (owner reviews); `tech[]` labels reuse only words from the approved descriptions; `featured=true` only for LaLiga DSP, IMMS — Inditex, WorldRemit Services; exactly five approved project `https://` URLs (no store URLs invented for MN Agenda) |
| 2026-12-07 (MF-02) | Astro 5.18 content-layer realities: `file()` requires a stable `id` per JSON array item (language-shared ids added; content fields transcribed exactly otherwise); `src/content.config.ts` needs the named `export const collections`; the glob loader needs an explicit `generateId` to keep `about.<lang>` ids |
| 2026-12-07 (MF-02) | `package.json` `test` script is `vitest run src` (not `vitest --run`): plain vitest would also collect QA's `e2e/*.spec.ts`, and the frozen `npm test -- --run` form crashes vitest 5 on a duplicated flag; both `npm test` and `npm test -- --run` verified green |
| 2026-12-07 (MF-02) | Finding for MF-04: `06-test-plan.md §4` expects UNIT-01 wired into `ci.yml` from MF-02, but workflows are DevOps-owned and no DevOps is active in MF-02 — `ci.yml` was left untouched; UNIT-01/E2E are local gates in MF-02 and the CI wiring lands with T-017/T-018 (MF-04) or an owner-approved tweak |
| 2026-12-07 (MF-02) | Wording discrepancy noted (not changed): the draft task T-012 row still reads "ES at `/`", superseded by the approved ADR-003 (English at `/`); the implementation follows ADR-003. The owner may fix the row wording when merging |
| 2026-12-07 (MF-02) | Sandbox E2E prerequisites recorded: this container lacks Chromium system libraries and system fonts; the run stages Debian libs under `/tmp/opencode/pw-libs` (LD_LIBRARY_PATH) and DejaVu fonts in `$HOME/.fonts`. No repository change; a fresh sandbox needs both before `npx playwright test` works |
| 2026-12-08 (MF-03) | Run authorization: the owner's explicit non-interactive `Run MF-03` instruction authorizes the MF (same pattern as MF-02); `/workspace` is writable again in this sandbox, so the MF ran in the repo itself — the MF-02 run-mirror workaround was not needed |
| 2026-12-08 (MF-03) | Sandbox re-staged for E2E per the recorded MF-02 approach: 35 Debian 12 `.deb`s extracted to `/tmp/opencode/pw-libs`, `LD_LIBRARY_PATH` + `FONTCONFIG_PATH` via `/tmp/opencode/pw-env.sh`, DejaVu fonts in `$HOME/.fonts` (`HOME=/tmp` in this container); baseline re-verified green (48/48) before QA wrote red scenarios |
| 2026-12-08 (MF-03) | Profile photo (T-016): the owner's staged photo does not exist in this sandbox. Non-interactive decision — do not fabricate a portrait; commit an abstract Atlantic placeholder at `src/assets/diego-palla-profile.jpg` (8,487 B, no human likeness, no embedded text, JPEG segments verified) so the pipeline is verifiable end to end; the owner swaps the real photo in at PR review, same path, no code change (`src/assets/README.md` documents the swap). The ≤ 100 KB budget is asserted on the emitted build asset |
| 2026-12-08 (MF-03) | A11Y contrast gate kept dependency-free: the MF-03 subset of A11Y-01 is verified with computed-style WCAG math (`e2e/contrast.ts` + `design.spec.ts`), no new devDependencies — `package.json`/lockfile untouched, the known `npm audit` advisory count unchanged (pending point 10); full axe lands with MF-04 (T-019), LH-01 stays an MF-04+ gate per `06-test-plan.md §2` |
| 2026-12-08 (MF-03) | WCAG 2.5.3 (Label in Name, Level A) defect found by QA's verification and fixed inside the MF (the flaw was in the orchestrator's pinned contract, not the implementation): the toggle's accessible name is now state-dependent (`theme.toggleLabelDark/Light`, replacing `theme.toggleLabel`) and contains its visible word case-insensitively, exactly as axe's `label-content-name-mismatch` measures it; QA amended the spec first (red), the Implementer turned it green |
| 2026-12-08 (MF-03) | Astro `<Image>` reality: the optimized hero asset is emitted as WebP (`diego-palla-profile.*.webp`, 3,158 B at 480 px, quality 82) — within the FR-09 ≤ 100 KB budget and better for MF-04's Lighthouse; the owner's real JPEG drop-in transcodes automatically |
| 2026-12-08 (MF-03) | Dark tokens are declared twice by necessity (`[data-theme="dark"]` for the JS path + `@media (prefers-color-scheme: dark) { :root:not([data-theme]) }` for the zero-JS path); `tokens.test.ts` enforces the two blocks stay identical. Vitest stubs CSS imports (even `?raw`), so the test reads `tokens.css` via `node:fs` — recorded as a repo convention |
| 2026-12-08 (MF-03) | Transient concurrent-build failure observed and adjudicated: two `astro build` processes (orchestrator + QA verification) raced on `dist/` and the image cache; environment artifact, not a repository defect — both re-runs green. Future runs: one builder at a time |
| 2026-12-08 (MF-03) | No DevOps activity (per the activation matrix); CI workflows untouched. The PR will run the change-aware CI (BUILD-01 + LANG-01 on code changes); UNIT-01/E2E remain local gates until MF-04 wires them |
| 2026-12-08 (MF-04) | Run authorization: the owner's explicit non-interactive `Run MF-04` instruction authorizes the MF (same pattern as MF-02/03); repository state at run start: `master` = 4911a99 with MF-03's closure PR #8 merged (the owner's acceptance of design and UI copy) and PR #9 carrying the **real profile photo** — MF-03's review items (a)–(c) resolved before MF-04 started |
| 2026-12-08 (MF-04) | Sandbox simpler than recorded: this container already ships the Chromium system libraries and fonts, so the MF-02/03 `.deb`+font staging was unnecessary; `npm ci`, Playwright Chromium and Lighthouse 13.7.0 (via `npx`) all worked out of the box |
| 2026-12-08 (MF-04) | Role exception, recorded for the owner's PR review: the `ci.yml` wiring (T-017/T-018, exactly as `06-test-plan.md §4` prescribes — "UNIT-01 (from MF-02), Playwright + axe (from MF-04)") was executed by the **orchestrator**, not DevOps, because the activation matrix activates no DevOps in MF-04 and the MF-02 decision log had already assigned the wiring to T-017/T-018. The edit is additive (same single `gates` job, required-check name unchanged), `e2e/` and `public/` were added to the change-detection paths, and the first CI execution of the new steps is the closure-PR run the owner merges on. This resolves the MF-02 recorded finding |
| 2026-12-08 (MF-04) | LH-01 recorded per MF (T-020's sanctioned alternative) instead of CI-wiring: the committed dependency-free runner `scripts/lighthouse-gate.mjs` (Lighthouse 13.7.0 through `npx`, CHROME_PATH = the Playwright Chromium) keeps `package.json` free of a Lighthouse dependency while the audit backlog is frozen until MF-06 (pending point 10); scores recorded in the gate-evidence table, re-runnable for MF-06's T-027 |
| 2026-12-08 (MF-04) | 24×24 px targets kept under the **strict** reading of NFR-01 ("Interactive targets ≥ 24×24 px", no exceptions): relaxing to WCAG 2.5.8's inline exception would amend the spec and need owner approval — impossible in a non-interactive run; additionally the failing links (project/contact/footer/404) are standalone list items and paragraphs, not sentence-inline text. Fixed with `base.css` hit areas (`inline-flex`, `min-height: 24px`); QA measured all controls compliant and approved; the small visual delta (taller link rows) rides with the closure PR. Closes pending point 15 |
| 2026-12-08 (MF-04) | `og:image` = `public/og-image.jpg`, a byte-exact copy of the approved profile photo (the same allowlisted fact; a stable absolute URL for unfurlers, no new personal data); the whole Open Graph block is gated behind `canonicalPath`, so the 404 pages carry no OG at all - consistent with their no-canonical/no-hreflang contract (QA approved) |
| 2026-12-08 (correction) | Favicon monogram fixed: the first glyph read "b" (stem left of the bowl); it now reads "d" (bowl left, ascender stem right) and the PNG fallbacks were regenerated with `scripts/generate-favicons.mjs`. Gates re-run on the branch: check/build/unit/E2E 97/97/LANG green |
| 2026-12-08 (MF-04) | Favicon: abstract geometric "dp" monogram in ADR-005 token colors (no human likeness, no `<text>`, renders identically everywhere); PNG fallbacks (192/512 + apple-touch-icon 180, full-bleed because iOS masks it) generated once by the committed `scripts/generate-favicons.mjs` using sharp (Astro's transitive dependency); icon hrefs are BASE_URL-aware via `publicAssetPath()` so the Pages preview serves them — verified with the `BASE_PATH` probe |
| 2026-12-08 (MF-04) | Known non-blocking quirk recorded (QA finding, approved as acceptable): under a `BASE_PATH` build the sitemap integration appends the base to its URLs (`https://www.diegopalla.com/diegopalla.com/…`) while canonical/hreflang/og stay on the production origin — a preview-deployment-only artifact (SEO-01 targets the production deployment), superseded when MF-05 replaces the preview; optional cleanup later: skip or post-process the sitemap in base-path builds |
| 2026-12-08 (MF-04) | Inapplicable run-template instructions recorded honestly: the repo has no `web/` subdirectory (the repository root *is* the web project, so all gates applied), and no database/integration infrastructure exists to fall back on (static site per ADR-001); the only CI-verifiable item ("green in CI") rides with the closure-PR run by design |

## Pending points for user review

Handled **one by one**, without moving forward without approval:

1. ~~**Phase 0 final approval**~~ — **resolved 2026-12-07:** approved by the user ("Aprobar y seguir").
2. ~~Design veto window~~ — **resolved 2026-12-07:** variant A "Atlantic minimal" confirmed.
3. ~~Default language~~ — **resolved 2026-12-07:** English at the root; Spanish and Galician prefixed.
4. ~~Private projects~~ — **resolved 2026-12-07:** excluded from the MVP.
5. ~~Twitter/X handle~~ — **resolved 2026-12-07:** none for now; reopens when a handle is provided.
6. ~~Galician copy~~ — **resolved 2026-12-07:** owner reviews it in MF-02.
7. ~~Tenure figure~~ — **resolved 2026-12-07:** 20 years.
8. **Domain renewal (operational reminder, stays open):** the renewal of `diegopalla.com` (provider, date, cost) is tracked **only in the owner's private notes outside this repository**; the orchestrator re-checks with the owner at MF-05 that it is covered.
9. ~~NAS agentic runner~~ — **resolved 2026-12-07:** registered and verified with a safe no-op dispatch in MF-01 (T-025); the credit/subscription prerequisite remains outside this repo's scope.
10. **`npm audit` advisories (planned):** the Astro 5 tree reports 5 advisories (1 low, 3 high, 1 critical). The owner decided on 2026-12-07 to upgrade to Astro 7 in **MF-06** (after MF-05); until then the project stays on Astro 5. MF-04 added `@axe-core/playwright` and `@astrojs/sitemap` **without changing the count** (verified after install: still 1 low, 3 high, 1 critical; Lighthouse itself runs through `npx` and is not a dependency).
11. ~~**MF-01 approval**~~ — **resolved 2026-12-07:** closure PR #1 merged by the owner; the explicit `Run MF-02` instruction authorized this MF-02 run.
12. ~~**Owner copy review (MF-02 acceptance)**~~ — **closed 2026-12-08:** the closure PRs #6 (implementation) and #7 (QA e2e suite) were merged by the owner, closing the recorded review channel; any copy can still be rewritten at any time through the permanent mechanism `src/content/**` and `src/i18n/**` (US-05).
13. ~~**`e2e/` placement**~~ — **resolved 2026-12-08:** the QA-owned Playwright suite lives at the repository root (`e2e/`, merged via PR #7); `npm run test:e2e` works from the repo, and MF-03's scenarios were added there directly.
14. ~~**MF-03 owner review items**~~ — **resolved 2026-12-08:** (a) the **real profile photo** was merged by the owner himself via PR #9 (byte-measured in MF-04: emitted asset 10 KB ≤ 100 KB); (b) the ES/GL UI copy and (c) the visual veto were accepted through the recorded merge channel (closure PR #8); (d) QA's manual-only notes (screen-reader announcements, real-zoom rendering, paint-timing flash) are superseded where MF-04 could machine-verify (targets, non-text contrast, hover/focus states — pending point 15) and otherwise remain available to the owner at any time by inspection.
15. ~~**Forward-looking a11y notes for MF-04 (non-blockers)**~~ — **resolved 2026-12-08 (MF-04):** axe landed (`@axe-core/playwright`): 0 violations of any impact on all routes; the `target-size` concern became a real fix — every interactive control now measures ≥ 24×24 px (the strict NFR-01 reading kept; see the decision log); non-text contrast (focus indicators, meaningful borders) verified ≥ 3:1 and hover/focus text ≥ 4.5:1 in both themes. Still not machine-verifiable, honestly recorded: `:visited` contrast (browsers hide it), WCAG 2.4.13 focus *appearance* (AAA), and true zoom (the 375/640 px @2× simulation stays the proxy).
16. ~~**LH-01 enforcement**~~ — **resolved 2026-12-08:** the owner chose a separate **manual** pipeline (`.github/workflows/lighthouse.yml`, `workflow_dispatch`) instead of enforcing LH-01 on every push; it audits the local preview by default or a deployed URL, and the scores are recorded in the MF report.
