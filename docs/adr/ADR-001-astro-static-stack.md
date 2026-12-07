# ADR-001 — Astro static stack

**Status:** accepted (Phase 0, 2026-12-07) · **Scope:** site framework

## Context

The site is a personal, content-oriented, trilingual landing. Micro-phases run
unattended (agents), so the stack must have a deterministic build, real test
tooling and low maintenance. The repo is public and free-tier hosted.

## Options considered

1. **Plain HTML/CSS/JS** — zero build, but no components, no content model, weak gates (only Playwright).
2. **React + Vite SPA** — matches the tooling used elsewhere by the owner, but ships a framework runtime to render text; hurts the zero-JS and performance goals.
3. **Hugo / Jekyll / Eleventy** — capable generators, but older tooling (Go/Ruby), weaker TypeScript story, less uniform testing.
4. **Astro** — components + content collections + TypeScript + Vite, static output with zero JS by default.

## Decision

**Astro 5 + TypeScript (strict), `output: 'static'`, Vite build, Node 22.**
Content as zod-validated collections; UI strings as typed dictionaries; the only
allowed interactive island is the theme toggle (degrading to CSS-only).

## Consequences

- `npm ci / astro check / npm run build / vitest / Playwright` all work as gates (BUILD-01, UNIT-01, E2E-01…).
- Zero-JS baseline makes Lighthouse ≥ 90 (NFR-02) realistic without tuning heroics.
- The team/agents must know Astro conventions (small learning cost, offset by docs).
- Upgrades are minor-version bumps with migration notes; pinned in `package.json`.
