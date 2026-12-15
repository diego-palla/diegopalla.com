# Project instructions — diegopalla.com personal website

- Write every committed artifact in **English**: code, identifiers, comments, tests, documentation, configuration, workflow names and agent prompts. Conversation with the user can happen in Spanish or Galician; the repository is always English. The only exception is site copy, which ships in **Spanish, Galician and English** under `src/content/` and `src/i18n/` (policy and glossary: `docs/language.md`).
- Non-ASCII test data outside the allowlisted content paths: write it as escapes (`"\u00e9"`) or with a non-Spanish character. See `docs/language.md`.
- Read `docs/progress.md` before acting: that file, not the conversation, is the source of truth of the project state.
- Run **one micro-phase at a time**. The trigger is `/flow MF-xx`, which selects the `orchestrator` agent.
- Do not write code or touch CI/deploy outside the approved MF. If something outside the scope is needed, stop and ask.
- Required sequence: **QA writes failing scenarios → Implementer turns them green with unit tests → QA verifies E2E/axe**. DevOps takes part only in MF-01 and MF-05.
- Never mark tasks `[x]` in `docs/08-tasks.md` without green gates. Update `docs/progress.md` when an MF closes and ask for approval before the next.
- **This repository is public.** Nothing personal beyond the allowlist of `docs/04-content-and-data-policy.md` may be committed: no personal e-mail addresses, no phone numbers, no home address, no birth dates, no credentials, no client-confidential details, no internals of private repositories. Once pushed, history is public: treat every commit as a publication.
- Mandatory gate in **every** MF: run the `public-content-audit` skill before closing and record `SECRET_SCAN=CLEAN` and `CONTENT_SCAN=CLEAN` in `docs/progress.md`. The orchestrator verifies it even when no other role is active.
- Static and privacy-first by design: no backend, no database, no secrets, no SOPS, no Docker, no analytics, no cookies, no third-party requests.
- Accessibility and performance are gates, not nice-to-haves: WCAG 2.2 AA and Lighthouse ≥ 90 in the four categories on every language route (`docs/06-test-plan.md`).
- DNS changes at the domain registrar are executed **only by the user**, following the runbook in `docs/11-infrastructure.md`. Agents never touch the registrar or the DNS panel.
- Local commit identity: the owner's, configured only in the local repo (never committed to the tree). Every change lands through a **pull request** (never a direct push to `master`); the owner merges.
- The ADRs (`docs/adr/`) are frozen decisions. If a finding changes one, stop, propose the change and wait for approval.
- MF execution is local-first. The NAS agentic runner (`agentic-runner` repository) may execute MFs later, when credits allow; nothing in this repo may depend on it.
- **Documentation stays current:** every change to scope, decisions, gates, tasks or project state updates the affected `docs/` files (including `progress.md`) in the same pull request. Stale documentation is a defect.

- Keep `.agentic-runner.json` current: declare the services the test suite needs (`services`) and the paths agents must not modify (`protected_paths`) in the same change that adds or removes them.
