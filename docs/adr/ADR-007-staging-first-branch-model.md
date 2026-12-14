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

## Open implementation choices (tracked in MF-09)

1. How automatic PRs target `staging`: a `base_branch` input in `agentic-runner`
   (change in the other project) or making `staging` the repository default
   branch (no runner change, but it moves the ruleset's default-branch target
   and the clone default).
2. How a push to `staging` triggers the staging site deploy (the staging site
   lives in another repository): a fine-grained token as an Actions secret
   (first secret of this repository - needs a policy update) versus a scheduled
   refresh (no secret, not immediate).
3. How the `promote` action makes the production deploy run, given that pushes
   made with `GITHUB_TOKEN` do not trigger other workflows.

## Consequences

- Production changes are always reviewed on staging first.
- The staging branch becomes the busiest branch: its history is the integration
  history, and `master` stays a promotion log.
- Reverting is a first-class operation, so the staging site must always reflect
  the current `staging` head.
