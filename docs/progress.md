# Implementation progress

**Global status:** Phase 0 approved by the user on 2026-12-07. MF-01 executed and green the same day and its closure PR merged (`mf-01/closure`, plus `chore/vscode-workspace` and `docs/mf-06-plan`): repository public, Astro skeleton building, CI green, Pages preview live, license and language guard in place. **MF-02 (Content and i18n) executed and green on 2026-12-07** (non-interactive run): trilingual content collections + dictionaries, EN default at `/` with `/es/` and `/gl/` routes, switcher with anchor preservation, canonical/hreflang, localized 404; gates BUILD-01 · UNIT-01 · E2E-01…04 · SEO-basics · LANG-01 · CONTENT-01 all green, verified independently by QA and the orchestrator. Changes are staged in the working tree (no commit — the owner's workflow opens the PR). Two items ride with the closure PR: the owner's copy review (EN/ES, native Galician — the MF-02 acceptance step) and copying the QA-owned `e2e/` directory into the repo root, which the sandbox could not create (root-owned `/workspace`; the complete files live in the run mirror `/tmp/opencode/mf02/e2e/` with a checksum manifest in the MF report). Next: **MF-03 (Design and theme)** after the owner approves MF-02.

> This file is updated at the end of each micro-phase. Do not mark `[x]` without green gates.

| MF | Name | Status | Date | Gates | Notes |
| --- | --- | --- | --- | --- | --- |
| MF-01 | Repo foundations and CI | [x] | 2026-12-07 | BUILD-01 ✅ · LANG-01 ✅ · CONTENT-01 ✅ (`SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN`) · CI green · Pages preview live | T-001…T-008 done; T-025 safe no-op dispatch green (no PR); closure PR merged 2026-12-07 |
| MF-02 | Content and i18n | [x] | 2026-12-07 | BUILD-01 ✅ · UNIT-01 ✅ (19/19) · E2E-01…04 ✅ + SEO-basics ✅ (19/19) · LANG-01 ✅ · CONTENT-01 ✅ (`SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN`) | T-009…T-013 done; owner copy review rides with the closure PR; `e2e/` blocked from the tree by the sandbox (delivered via the run mirror) |
| MF-03 | Design and theme | [ ] | — | — | — |
| MF-04 | Quality gates | [ ] | — | — | — |
| MF-05 | Deploy and DNS | [ ] | — | — | — |
| MF-06 | Astro 7 upgrade | [ ] | — | — | Planned after MF-05 (owner decision 2026-12-07) |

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
10. **`npm audit` advisories (planned):** the Astro 5 tree reports 5 advisories (1 low, 3 high, 1 critical). The owner decided on 2026-12-07 to upgrade to Astro 7 in **MF-06** (after MF-05); until then the project stays on Astro 5. MF-02 adds `vitest` + `@playwright/test` without changing the advisory count (verified after install: still 1 low, 3 high, 1 critical).
11. ~~**MF-01 approval**~~ — **resolved 2026-12-07:** closure PR #1 merged by the owner; the explicit `Run MF-02` instruction authorized this MF-02 run.
12. **Owner copy review (MF-02 acceptance, open on the closure PR):** the English, Spanish and Galician copy was drafted strictly from the allowlisted facts; the owner (native speaker of Spanish/Galician) reviews and may rewrite any file at PR acceptance — the permanent editing mechanism is `src/content/**` and `src/i18n/**` (US-05).
13. **`e2e/` placement (open until the PR workflow syncs it):** the QA-owned Playwright suite (7 files) is complete and green in the run mirror `/tmp/opencode/mf02/e2e/` but could not be created at the repository root from this sandbox (root-owned `/workspace`); the PR workflow must copy it in before opening the PR (`cp -a /tmp/opencode/mf02/e2e /workspace/`; checksums in the MF report). Until then `npm run test:e2e` only works where the directory exists.
