# ADR-007 - Staging-first branch model

**Status:** accepted (2026-12-14) · **Scope:** delivery workflow

## Context

MF-08 created a real staging site. The owner now wants staging to be the
integration point: automatic agent pull requests land there, every merge
deploys staging, and production only receives what has been reviewed on
staging. A completed change that does not convince him must be revertible.

## Decision

- **Automatic PRs target `staging`** (agentic-runner PRs included).
- **Every merge into `staging` deploys the staging site** automatically.
- **Promotion to production is an explicit action** (`promote` workflow):
  it moves `staging` into `master` (merge) and deploys production.
- **Completed PRs on `staging` can be reverted** (GitHub revert pull requests
  target `staging`; the revert deploys staging again).
- `master` only receives promoted merges; the protection baseline extends to
  `staging` (pull request + CI check required).

## Decisions (owner, 2026-12-14)

1. **`staging` becomes the repository default branch.** The ruleset must then
   target `refs/heads/master` and `refs/heads/staging` explicitly (not
   `~DEFAULT_BRANCH`) so production keeps its protection. `agentic-runner` PRs
   target the default branch, so no runner change is needed.
2. **Cross-repository deploy trigger with a fine-grained token** (no scheduled
   refresh): the token is stored as an Actions secret and dispatches the
   staging site deploy after every merge into `staging`. It is the first secret
   of this repository: `04` and `11` must document it and its scope.
3. **Promotion reuses that token**: the action opens/merges the `staging` ->
   `master` PR after the required check, so the resulting push is
   user-attributed and triggers the production deploy. Fallback if the event is
   ever suppressed: dispatch `deploy-pages.yml` explicitly (`actions: write`).

## Consequences

- Production changes are always reviewed on staging first.
- The staging branch becomes the busiest branch: its history is the integration
  history, and `master` stays a promotion log.
- Reverting is a first-class operation, so the staging site must always reflect
  the current `staging` head.
