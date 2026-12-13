# ADR-006 - Staging environment on a second Pages repository

**Status:** accepted (2026-12-14) · **Scope:** deployment

## Context

Since `www.diegopalla.com` became the Pages custom domain (MF-05), the `github.io`
preview redirects to production and there is no place to review a change before
it is published. The owner asked for a staging web environment (2026-12-14).

## Options considered

1. **NAS + Cloudflare Tunnel** (`staging.diegopalla.com`) - full control, but a
   container, a tunnel route and an operator step for every deploy.
2. **Third-party previews** (Cloudflare Pages, Netlify) - the easiest per-PR
   previews, but a new provider and account for a static mirror.
3. **Second GitHub Pages repository** - free for public repos, the same deploy
   model as production, and an independent URL; needs one more repo and a DNS
   record.
4. **Local/LAN only** - no web staging at all.

## Decision

**Option 3**, chosen by the owner:

- Staging URL: **https://webstg.diegopalla.com** (CNAME `webstg` -> `diego-palla.github.io`).
- Hosting: the public repository `diego-palla/webstg.diegopalla.com`, with its
  own GitHub Pages site and custom domain.
- Source: the **`staging` branch** of `diego-palla/diegopalla.com`, updated
  manually by the owner.
- Deploy: a workflow in the staging repository clones the staging branch with
  plain `git` (no cross-repository token or secret), builds with
  `PUBLIC_STAGING=true`, replaces `robots.txt` with `Disallow: /` and deploys
  the artifact to its own Pages site.
- Staging is **public but not indexable** (`noindex` meta, staging robots.txt)
  and shows a fixed **STAGING banner** with a distinct accent so it is never
  confused with production.
- Production is untouched: the staging workflow never deploys to the
  production site.

## Consequences

- The owner creates one repo and one DNS record; the rest is automated by the
  staging workflow (manual dispatch, optional daily refresh).
- No new secrets: the staging repo only reads the public staging branch.
- The staging branch can drift; the owner decides when to update it from `master`.
- A second repository to maintain (one workflow file), accepted by the owner.
