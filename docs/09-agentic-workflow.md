# 09 — Agentic implementation workflow

**Version:** 1.0 · **Depends on:** `07-plan.md`, `08-tasks.md` · **Agent roles:** `10-agent-roles.md`

## 1. Principle

Work is split into **micro-phases (MF)**: blocks of 2–8 tasks that produce a
verifiable result. Only **one micro-phase runs at a time**. Do not move on until
its gates are green and the user approves it.

## 2. Agent rules

1. **Read before writing:** on receiving `/flow MF-xx` (or `Run MF-xx`), read this document, the state in `progress.md`, the corresponding micro-phase in `08-tasks.md` and the referenced artifacts. The `/flow` command automatically selects the `orchestrator` agent.
2. **Closed scope:** implement only the tasks of the MF. If something necessary appears outside the scope, **stop and ask**; do not anticipate.
3. **Acceptance first:** QA writes the MF acceptance scenarios before implementing and leaves them red; the Implementer makes them pass together with its unit tests; QA verifies green. See `10-agent-roles.md`.
4. **Mandatory verification:** run the MF commands. A red gate blocks progress.
5. **Public repository:** never commit personal facts outside the allowlist of `04-content-and-data-policy.md`, never paste secrets, and treat every commit as a publication.
6. **Decisions:** if a finding changes an ADR or the spec, stop, propose the change and wait for explicit approval.
7. **State:** when done, update `docs/progress.md` with date, gates run and result. Mark tasks `[x]` in `08-tasks.md` **only** if the acceptance criterion and its gate are green.
8. **Report:** at the end of each MF deliver: what was done, what was verified, what remains pending and the next suggested command.
9. **Documentation stays current:** any change to scope, decisions, gates, tasks or project state updates the affected `docs/` files (including `progress.md`) in the same pull request. Stale documentation is a defect.

## 3. Request template (user → agent)

```
/flow MF-xx
Follow: docs/09-agentic-workflow.md, docs/08-tasks.md, docs/04-content-and-data-policy.md.
Do not advance to MF-xx+1 without my approval.
```

If the user wants a prior review:

```
Review MF-xx before implementing: show the plan, risks and planned tests.
```

## 4. Report template (agent → user)

```
MF-xx — <name>
- Tasks: T-…, T-…  (status: done / partial / blocked)
- Changes: <main files>
- Verification: <commands> → ✅ / ❌
- Content audit: SECRET_SCAN=… · CONTENT_SCAN=…
- Risks/new decisions: <none | detail + ADR/spec to update>
- Next: MF-xx+1 (<name>) — awaiting approval.
```

## 5. Micro-phase map

| MF | Name | Tasks | Verifiable output | Gates |
| --- | --- | --- | --- | --- |
| MF-01 | Repo foundations and CI | T-001…T-008, T-025 | Repo, CI, Pages preview, license, language guard, runner registration | BUILD-01, LANG-01, CI green, CONTENT-01 |
| MF-02 | Content and i18n | T-009…T-013 | Trilingual content, switcher, hreflang, 404 | UNIT-01, E2E-01…04, CONTENT-01 |
| MF-03 | Design and theme | T-014…T-016 | Tokens, layout, responsive, dark toggle, photo | BUILD-01, E2E-01/02, A11Y contrast, CONTENT-01 |
| MF-04 | Quality gates | T-017…T-021 | Vitest, Playwright, axe, Lighthouse, SEO | UNIT-01, E2E, A11Y-01, LH-01, SEO-01, CONTENT-01 |
| MF-05 | Deploy and DNS | T-022…T-024 | Production site + domain cutover | All gates against production, CONTENT-01 |
| MF-06 | Astro 7 upgrade | T-026…T-029 | Astro 7 with the full gate suite green again and production redeployed | BUILD-01, UNIT-01, E2E, A11Y-01, LH-01, SEO-01, CONTENT-01 |
| MF-07 | Design polish: palette, layout and sections | T-030…T-037 | Owner-approved palette, wider responsive layout, differentiated sections, navigation + floating contact menu, skills/hobbies sections, copy refinements | BUILD-01, E2E, A11Y-01, LH-01, CONTENT-01 |
| MF-08 | Staging environment | T-023…T-027 | webstg.diegopalla.com with banner + noindex, deployed from the staging branch | BUILD-01, E2E, LANG-01, CONTENT-01 |
| MF-09 | Staging-first delivery | T-028…T-032 | Staging as the integration branch, auto-deploy, promote, revert | BUILD-01, E2E, LANG-01, CONTENT-01 |

## 6. Micro-phase dependencies

```mermaid
flowchart LR
  MF01 --> MF02 --> MF03 --> MF04 --> MF05 --> MF06 --> MF07 --> MF08 --> MF09
```

MF-03 and MF-04 may swap order **only** with explicit user approval (see
`07-plan.md §3`).

## 7. Global "Done" criterion for a micro-phase

- [ ] All its tasks marked `[x]` in `08-tasks.md`.
- [ ] Gates of the table green, with output recorded in `progress.md`.
- [ ] `SECRET_SCAN=CLEAN` and `CONTENT_SCAN=CLEAN` from the `public-content-audit` skill.
- [ ] No ADR/spec changes without approval.
- [ ] User approves before moving to the next MF.
