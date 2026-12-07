# Implementation progress

**Global status:** **Phase 0 approved by the user on 2026-12-07** ("Aprobar y seguir") after the one-by-one veto review: design variant A confirmed; default language changed to **English at the root** (`/` EN, `/es/` ES, `/gl/` GL — ADR-003 amended); private projects excluded from the MVP; no Twitter/X link; the owner reviews the Galician copy in MF-02; the approved tenure figure is **20 years**; the domain renewal stays as an operational reminder; the NAS `agentic-runner` integration is promoted to MF-01 (T-025) as the multi-project pilot, preflight-blocked without credits. Same day, a privacy correction removed registrar data (provider, renewal date, pricing) from all artifacts and added it to the forbidden list of `04-content-and-data-policy.md`; caught before git initialization, so there is no history exposure. No micro-phase has run; the repository is not yet git-initialized (that is MF-01, T-001). Next step: `/flow MF-01`.

> This file is updated at the end of each micro-phase. Do not mark `[x]` without green gates.

| MF | Name | Status | Date | Gates | Notes |
| --- | --- | --- | --- | --- | --- |
| MF-01 | Repo foundations and CI | [ ] | — | — | — |
| MF-02 | Content and i18n | [ ] | — | — | — |
| MF-03 | Design and theme | [ ] | — | — | — |
| MF-04 | Quality gates | [ ] | — | — | — |
| MF-05 | Deploy and DNS | [ ] | — | — | — |

## Decision log during Phase 0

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

## Pending points for user review

Handled **one by one**, without moving forward without approval:

1. ~~**Phase 0 final approval**~~ — **resolved 2026-12-07:** approved by the user ("Aprobar y seguir"). MF-01 can start on request.
2. ~~Design veto window~~ — **resolved 2026-12-07:** variant A "Atlantic minimal" confirmed.
3. ~~Default language~~ — **resolved 2026-12-07:** English at the root; Spanish and Galician prefixed.
4. ~~Private projects~~ — **resolved 2026-12-07:** excluded from the MVP.
5. ~~Twitter/X handle~~ — **resolved 2026-12-07:** none for now; reopens when a handle is provided.
6. ~~Galician copy~~ — **resolved 2026-12-07:** owner reviews it in MF-02.
7. ~~Tenure figure~~ — **resolved 2026-12-07:** 20 years.
8. **Domain renewal (operational reminder, stays open):** the renewal of `diegopalla.com` (provider, date, cost) is tracked **only in the owner's private notes outside this repository**; the orchestrator re-checks with the owner at MF-05 that it is covered.
9. ~~NAS agentic runner~~ — **resolved 2026-12-07:** promoted to MF-01 (T-025) as the multi-project pilot; the credit/subscription prerequisite (vault-manager pending point 7) remains outside this repo's scope.
