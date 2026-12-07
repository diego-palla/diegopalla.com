---
description: Runs one micro-phase of the SDD agentic flow with the orchestrator agent
agent: orchestrator
subagent: false
---

Run the diegopalla.com agentic flow for $ARGUMENTS.

If the argument does not identify a micro-phase with the `MF-xx` format, ask which one should run and stop without making changes.

Strictly apply `docs/09-agentic-workflow.md` and `docs/10-agent-roles.md`:

1. Read `docs/progress.md`, check that the previous micro-phase is closed and approved, and read the artifacts referenced by the requested MF.
2. Show the user the MF plan, risks and gates first.
3. Sequence the subagents according to the role matrix: QA writes the red scenarios first, the Implementer turns them green with unit tests, QA verifies E2E/axe/Lighthouse/SEO, and DevOps takes part only in MF-01 and MF-05.
4. Hand each subagent the documents, the exact scope, the gates and the report template; do not assume they inherit your context.
5. Verify every gate yourself, run the `public-content-audit` skill (never close an MF without `SECRET_SCAN=CLEAN` and `CONTENT_SCAN=CLEAN`) and update `docs/08-tasks.md` and `docs/progress.md` with the real state.
6. Produce the MF report and ask for approval before continuing to the next one.

Do not write application code, do not change ADRs or the spec without asking, do not commit personal data beyond the allowlist of `docs/04-content-and-data-policy.md`, do not touch the domain registrar/DNS, and never push directly to `master`: every change lands through a pull request (the owner merges).
