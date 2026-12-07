# ADR-004 — Public repository with a personal-data allowlist

**Status:** accepted (Phase 0, 2026-12-07) · **Scope:** data policy, security posture

## Context

The repository and the deployed site are **public by design** (free GitHub Pages
requires a public repo). The owner's professional facts are intentionally public,
but the source material (LinkedIn profile, its PDF export) also contains private
contact data (personal phone numbers and e-mail addresses) that must never leak
into a public repository. Git history makes every commit a permanent publication.

## Decision

1. A **pre-approval allowlist** of public facts governs all content: `04-content-and-data-policy.md §2` is the single source of truth; anything outside it is forbidden until the user approves an amendment.
2. **Explicit vetoes:** personal e-mail addresses, phone numbers, home address, birth dates, ID numbers, family data, credentials and client-confidential details are never committed — regardless of where they came from.
3. A mandatory **`public-content-audit` gate in every MF** scans the tree and the diff for secret patterns and forbidden personal data (`SECRET_SCAN=CLEAN` + `CONTENT_SCAN=CLEAN` in `docs/progress.md`); any hit blocks the MF.
4. Private repositories (`vault-manager`, `agentic-runner`) may be referenced by name only with explicit user approval; their internals are never published.
5. A leak in pushed history is not "fixed by deleting a commit": the orchestrator stops and the owner decides (history rewrite is a coordinated, approved operation).
6. The commit identity is configured locally by explicit owner choice (2026-12-07): demonstrating authorship outweighs address exposure. The address itself is never committed to the tree.

## Consequences

- Agents must treat the allowlist as a hard boundary when writing any content.
- The audit skill adds one deterministic gate per MF (cheap, automatable).
- New facts (e.g. a Twitter handle) enter only through an approved allowlist update.
- No secrets/SOPS/environments exist in this repo by design; CI stays secret-free.
