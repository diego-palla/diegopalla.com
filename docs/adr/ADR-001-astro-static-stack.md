# ADR-001 — Astro static stack

**Status:** accepted (Phase 0, 2026-12-07; amended 2026-12-08: Astro 7 shipped in MF-06) · **Scope:** site framework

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

**Astro 7 + TypeScript (strict), `output: 'static'`, Vite 8 build, Node 22 (>= 22.23.4).**
Content as zod-validated collections; UI strings as typed dictionaries; the only
allowed interactive island is the theme toggle (degrading to CSS-only).

## Consequences

- `npm ci / astro check / npm run build / vitest / Playwright` all work as gates (BUILD-01, UNIT-01, E2E-01…).
- Zero-JS baseline makes Lighthouse ≥ 90 (NFR-02) realistic without tuning heroics.
- The team/agents must know Astro conventions (small learning cost, offset by docs).
- Upgrades are minor-version bumps with migration notes; pinned in `package.json`.

## Amendment (2026-12-08)

The owner approved upgrading to **Astro 7** as a new final micro-phase
(**MF-06**, after MF-05) to clear the `npm audit` advisories of the Astro 5
tree. MF-06 upgraded the project to Astro 7.4.x on 2026-12-08/09: the Rust
compiler (stricter HTML), the Sätteri Markdown processor and the JSX
whitespace default required no template changes; the pinned
`@astrojs/language-server` override was no longer needed and was removed;
`npm audit` reports **0 vulnerabilities**. Every gate was re-run green
(`astro check`, build, unit 34/34, E2E 97/97).
