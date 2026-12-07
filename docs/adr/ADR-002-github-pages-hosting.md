# ADR-002 — GitHub Pages hosting with a custom domain

**Status:** accepted (Phase 0, 2026-12-07) · **Scope:** hosting and deployment

## Context

The site must live under `www.diegopalla.com` (domain registered at a third-party registrar),
be free or near-free, require no servers to maintain, and deploy automatically
from the repository. The repository is public by requirement.

## Options considered

1. **NAS (WD PR4100) + Cloudflare Tunnel** — used by other projects of the owner, but adds ops burden (tunnel, uptime, certificates) for content that is purely static; contradicts "public, free, zero-maintenance".
2. **Cloudflare Pages** — excellent, but would move DNS to Cloudflare (a registrador-migration decision tracked separately outside this repo).
3. **Netlify / Vercel** — capable, but third-party accounts and plans for no gain here.
4. **GitHub Pages** — free for public repos, deploys from the same repo via Actions, supports the custom domain with automatic Let's Encrypt certificates.

## Decision

**GitHub Pages**, published by a GitHub Actions workflow from the `master` branch
of `github.com/diego-palla/diegopalla.com`. DNS stays at the registrar: CNAME `www →
diego-palla.github.io` and apex A records (or a 301 forward) — executed by the
owner following `11-infrastructure.md`. Enforce HTTPS on.

## Consequences

- Free tier, automatic deploys, HTTPS without manual certificates.
- The repo **must be public** (free Pages on private repos requires a paid plan) — this drives the data policy of ADR-004.
- CI runs on GitHub-hosted runners; the NAS is not needed for this project (the NAS `agentic-runner` may still execute MFs later, independent of hosting).
- Domain availability depends on the renewal being covered (renewal data lives in the owner's private notes, never in this repo); the `github.io` URL keeps working regardless.
