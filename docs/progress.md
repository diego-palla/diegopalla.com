# Implementation progress

**Global status:** Phase 0 approved by the user on 2026-12-07. **MF-01 executed and green the same day**: repository public at `github.com/diego-palla/diegopalla.com`, Astro skeleton building, CI green, Pages preview live at `https://diego-palla.github.io/diegopalla.com/`, license and language guard in place, NAS `agentic-runner` registration verified with a safe no-op dispatch. The closure is delivered as a pull request; the owner merges it (direct pushes to `master` are now blocked by a ruleset). Next: **MF-02 (Content and i18n)** after the owner approves MF-01.

> This file is updated at the end of each micro-phase. Do not mark `[x]` without green gates.

| MF | Name | Status | Date | Gates | Notes |
| --- | --- | --- | --- | --- | --- |
| MF-01 | Repo foundations and CI | [x] | 2026-12-07 | BUILD-01 ✅ · LANG-01 ✅ · CONTENT-01 ✅ (`SECRET_SCAN=CLEAN` · `CONTENT_SCAN=CLEAN`) · CI green · Pages preview live | T-001…T-008 done; T-025 safe no-op dispatch green (no PR); closure PR pending owner merge |
| MF-02 | Content and i18n | [ ] | — | — | — |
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
10. **`npm audit` advisories (planned):** the Astro 5 tree reports 5 advisories (1 low, 3 high, 1 critical). The owner decided on 2026-12-07 to upgrade to Astro 7 in **MF-06** (after MF-05); until then the project stays on Astro 5.
11. **MF-01 approval:** the closure pull request awaits the owner's review and merge before MF-02 starts.
