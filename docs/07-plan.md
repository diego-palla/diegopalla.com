# 07 — Execution plan

**Version:** 0.1 (Phase 0 draft) · **Depends on:** `02-specification.md`, `08-tasks.md`

## 1. Sequencing principle

1. **Foundations first** (repo, CI, deploy skeleton) so every later MF publishes
   a verifiable build.
2. **Content before design**: real copy in the three languages defines the
   markup that the design then styles.
3. **Quality gates before the domain cutover**: the site is public at the
   `github.io` preview URL while `/`, `/gl/`, `/en/` pass axe, Lighthouse and SEO.
   Only then does `www.diegopalla.com` point at it.
4. One micro-phase at a time; a task is Done only when its acceptance criterion
   and its gate are green and the user has approved the MF closure.

## 2. Phases

### Phase 0 — SDD artifacts and approval (this document set)

**Deliverable:** `docs/01…11`, ADR-001…ADR-005, `AGENTS.md`, `.opencode/`.
**Exit criterion:** the user approves the set (including the veto points listed
in `progress.md`).

### Phase 1 — Site MVP (MF-01 … MF-05)

| MF | Name | Verifiable output | Gates |
| --- | --- | --- | --- |
| MF-01 | Repo foundations and CI | Git repo (public), Astro skeleton building in CI, Pages preview live, license, language guard, NAS runner registered (safe dispatch) | BUILD-01, LANG-01, CI green, CONTENT-01 |
| MF-02 | Content and i18n | Trilingual content collections + dictionaries, switcher, hreflang, localized 404; owner-reviewed copy | BUILD-01, UNIT-01, E2E-01…04, SEO basics, CONTENT-01 |
| MF-03 | Design and theme | ADR-005 design system: tokens, layout, responsive, dark toggle, photo | BUILD-01, E2E-01/02, A11Y-01 (contrast), CONTENT-01 |
| MF-04 | Quality gates | Playwright + axe + Lighthouse + SEO fully wired and green on the preview | UNIT-01, E2E-01…04, A11Y-01, LH-01, SEO-01, CONTENT-01 |
| MF-05 | Deploy and DNS | Production Pages deployment, owner-executed DNS runbook, Enforce HTTPS, verification against production | All gates against production, CONTENT-01 |
| MF-06 | Astro 7 upgrade | Astro 7 installed, audit clean, full gate suite green, production redeployed | BUILD-01, UNIT-01, E2E-01…04, A11Y-01, LH-01, SEO-01, CONTENT-01 |
| MF-07 | Design polish: palette, layout and sections | Owner-approved palette, wider responsive layout, differentiated sections, in-page navigation + floating contact menu, skills/hobbies sections, copy refinements; contrast and visual gates green | BUILD-01, E2E, A11Y-01, LH-01, CONTENT-01 |
| MF-08 | Staging environment | webstg.diegopalla.com served from a second Pages repository, deployed manually from the `staging` branch, with the STAGING banner and noindex | BUILD-01, E2E, LANG-01, CONTENT-01 |
| MF-09 | Staging-first delivery | Automatic PRs target staging, staging auto-deploys on merge, promote action to production, revert flow | BUILD-01, E2E, LANG-01, CONTENT-01 |

### Phase 2 — Backlog (each requires spec change + approval, ADR when it alters frozen decisions)

Blog with RSS · self-hosted analytics · Twitter/X link (when the handle exists) ·
CV PDF · name-only references to private projects (pending approval) · design
re-skin using variants B/C from ADR-005.

## 3. Micro-phase dependencies

```mermaid
flowchart LR
  MF01[MF-01 foundations] --> MF02[MF-02 content + i18n] --> MF03[MF-03 design] --> MF04[MF-04 quality] --> MF05[MF-05 deploy + DNS] --> MF06[MF-06 astro 7 upgrade] --> MF07[MF-07 design polish: palette] --> MF08[MF-08 staging environment] --> MF09[MF-09 staging-first delivery]
```

- The design (MF-03) styles the markup that MF-02 produces; quality gates (MF-04)
  freeze what the domain cutover (MF-05) publishes.
- MF-04 and MF-03 can swap order if the user prefers gates before skin; ask
  before changing, do not reorder silently.

## 4. Estimation (reference, not a calendar)

| MF | Tasks | Relative complexity |
| --- | --- | --- |
| MF-01 | 9 | M |
| MF-02 | 5 | M |
| MF-03 | 3 | M |
| MF-04 | 5 | M |
| MF-05 | 3 | S |
| MF-06 | 4 | M |
| MF-07 | 8 | L |
| MF-08 | 5 | M |
| MF-09 | 5 | M |

## 5. Progress rules for the agent

1. Read the task in `08-tasks.md` and its traceability in `02-specification.md`.
2. Implement **only** the MF scope; do not get ahead.
3. Run the associated gate; if it fails twice, stop and ask.
4. Update the status in `08-tasks.md`/`progress.md` only with green gates.
5. Ask for user approval at the end of each MF before moving to the next.
