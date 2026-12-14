# 10 — Agent model and coordination

**Version:** 1.0 · **Depends on:** `09-agentic-workflow.md`, `06-test-plan.md`

## 1. Real agent inventory

| Agent | Origin | Capability | Use in this project |
| --- | --- | --- | --- |
| **`orchestrator`** | `.opencode/agents/orchestrator.md` (primary) | Reads documents, selects the MF, launches roles, verifies gates, runs the audit skill, asks for approval | Owner of the flow. Never delegates the decision to advance |
| **`explore`** | Environment subagent | Fast searches; does not modify files | Locate existing code before an MF that touches it |
| **`qa`** | `.opencode/agents/qa.md` (subagent) | Acceptance scenarios first; E2E + axe + SEO | Owner of the observable test layer (`e2e/**`) |
| **`implementer`** | `.opencode/agents/implementer.md` (subagent) | Application code and unit tests for one MF | One session per MF |
| **`devops`** | `.opencode/agents/devops.md` (subagent) | CI workflows, Pages deploy, DNS runbook docs, NAS runner registration | MF-01 and MF-05 only |

**Honest limitations:**

- Subagents do **not inherit** the context of this conversation: documents, scope and gates must be passed in the prompt.
- They run in the background and notify when done; you cannot wait by polling.
- "Read-only" roles are enforced by instruction, not by system permissions.
- **One writer per area** (see §4). Never two roles writing the same files.

## 1.1 Approved policy (Phase 0)

| Decision | Value |
| --- | --- |
| Who writes the application code | `implementer` subagent, one MF per session |
| Verification | The `orchestrator` runs the gates and reviews the diff; it does not rely on the report alone |
| Security review | **No separate security role**: the orchestrator runs the `public-content-audit` skill in every MF (`SECRET_SCAN` + `CONTENT_SCAN`) and stops on any hit |
| DevOps | Only MF-01 (foundations/CI) and MF-05 (deploy/DNS runbook) |
| Approval | One per MF (5 checkpoints) |
| Sequence within an MF | **QA defines acceptance scenarios first (red) → Implementer makes them pass (green) → QA verifies** |

## 2. Roles

### Orchestrator (primary agent, permanent)

- Reads `docs/progress.md` and `docs/09-agentic-workflow.md` before any action.
- Selects **one** MF, prepares the prompts for the active roles, sequences them.
- Runs/verifies the gates and decides whether the MF passes; updates `progress.md` and `08-tasks.md`.
- Runs the `public-content-audit` skill in every MF even when no other role is active.
- Asks the user for approval before the next MF.
- **Does not:** write application code, run QA's suite instead of QA, decide ADR/spec changes without asking, or execute registrar/DNS operations (owner-only).

### Explorer (`explore`, optional)

- **When:** before an MF that touches existing code, or to answer questions about the repository.
- **What it does not do:** write code, decide design or run tests.

### Implementer (subagent, one session per MF)

- **What it does:** receive QA's red scenarios, implement only the MF tasks in `src/**` and content files, add unit tests (Vitest) co-located or under `tests/`, and make the scenarios green.
- **What it does not do:** write E2E/axe specs (QA's), touch `.github/workflows/**` (DevOps's), use personal facts outside the allowlist, advance MFs or change ADRs.
- **Report:** template from `09-agentic-workflow.md §4` + list of unit tests added.

### QA Engineer (subagent, separate session)

- **First:** derives the acceptance scenarios from the FR/NFR and the MF gates; writes them in `e2e/`; runs them and documents that they are red.
- **Afterwards:** owns `e2e/**`; runs E2E, axe, Lighthouse and SEO checks; reports Step/Result/Expected.
- **What it does not do:** fix application code (returns it through the Orchestrator), repeat the Implementer's unit tests except as a regression gate, change the spec without approval.

### DevOps / Release (subagent, MF-01 and MF-05)

- **What it does:** owns `.github/workflows/**`, the Pages deployment configuration, the DNS runbook documentation in `11-infrastructure.md` and the NAS `agentic-runner` registration (T-025); verifies that CI reproduces the plan gates.
- **What it does not do:** write site code or product tests; introduce secrets, Docker or any backend (this repo is static and public).

## 3. Activation matrix per MF

| MF | Active roles (besides the Orchestrator) | Deliverable |
| --- | --- | --- |
| MF-01 | DevOps (+ QA verifying health/CI) | Repo, CI, Pages preview, license, language guard |
| MF-02 | QA + Implementer | Trilingual content, switcher, 404 |
| MF-03 | QA + Implementer | Tokens, layout, responsive, dark toggle, photo |
| MF-04 | QA + Implementer | Vitest, Playwright, axe, Lighthouse, SEO |
| MF-05 | DevOps + QA | Production deploy + DNS runbook + production verification |
| MF-06 | QA + Implementer (+ DevOps for the production redeploy) | Astro 7 upgrade with the full gate suite green |
| MF-07 | QA + Implementer | Palette (and theme mechanism if separate themes win) with contrast, axe and visual gates |
| MF-08 | QA + Implementer + DevOps | Staging repository, deploy workflow, staging mode, runbook |
| MF-09 | QA + Implementer + DevOps | Staging-first branch model, auto-deploy, promote action, revert flow |

## 4. File ownership (avoids conflicts)

| Area | Owner | Other roles |
| --- | --- | --- |
| `src/**` (components, pages, layouts, styles, content, i18n) | Implementer | QA/DevOps read-only |
| Unit tests (`*.test.ts`, `tests/**`) | Implementer | QA runs them as a gate |
| `e2e/**` | QA | Implementer does not edit |
| `.github/workflows/**`, Pages/DNS config | DevOps | Implementer does not edit |
| `docs/progress.md`, `docs/08-tasks.md` | Orchestrator | No one else writes |
| `docs/adr/**`, `docs/04-content-and-data-policy.md` | Orchestrator, only after user approval | — |

## 5. Prompt and escalation rules

1. Every prompt includes: `Repo: <absolute path>`, `Documents: docs/NN-…, docs/adr/ADR-00N`, `Scope: MF-xx / T-xxx`, `Gate: <commands>`, `File owner: <area>`, `Rule: do not advance, no unapproved personal data, no ADR changes`.
2. Prompts never include personal data beyond the allowlist or any credential.
3. One writer per area; the Orchestrator resolves conflicts before launching roles.
4. QA delivers red scenarios first with their execution result; the Implementer is not launched without that evidence (except MF-01, with no product behavior).
5. After each subagent, the Orchestrator **reads the report and verifies on its own**.
6. The Orchestrator stops and asks if: a gate fails twice, the content audit hits, the spec is ambiguous, an ADR/scope change is proposed, or any unapproved personal fact is about to be committed.
