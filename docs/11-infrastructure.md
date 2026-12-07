# 11 — Infrastructure

**Version:** 0.2 (Phase 0, privacy-corrected 2026-12-07) · **Depends on:** ADR-002 · **Owner of this runbook:** the user (registrar operations are never executed by agents)

> The registrar's name, renewal date and pricing are **deliberately not published**
> in this repository (see `04-content-and-data-policy.md`); they live in the owner's
> private notes outside the repo. This document stays registrar-generic.

## 1. Topology

| Piece | Choice |
| --- | --- |
| Repository | `github.com/diego-palla/diegopalla.com` — **public**, branch `master` |
| CI | GitHub Actions on **GitHub-hosted** `ubuntu-latest`, Node 22 (free for public repos; no NAS runner needed for CI) |
| Hosting | GitHub Pages, published by Actions from `dist/` |
| Certificate | Let's Encrypt, issued by GitHub after the custom domain resolves; **Enforce HTTPS** enabled manually |
| Domain | `diegopalla.com` at a third-party registrar; DNS managed by the owner in the registrar's panel (renewal covered via the owner's private notes) |
| Secrets | **None.** The repository has no secrets, no SOPS, no environments — by design (public repo) |
| Agentic runner | Local by default; the NAS `agentic-runner` is registered in MF-01 (T-025) as the multi-project pilot — real dispatch needs credits/subscription and stays preflight-blocked until then |

## 2. DNS records to set at the registrar (executed by the user, MF-05)

| Type | Name | Value | Purpose |
| --- | --- | --- | --- |
| CNAME | `www` | `diego-palla.github.io` | Serves the site at www.diegopalla.com |
| A | `@` | `185.199.108.153` | Apex also serves the site (add all four) |
| A | `@` | `185.199.109.153` | 〃 |
| A | `@` | `185.199.110.153` | 〃 |
| A | `@` | `185.199.111.153` | 〃 |
| TXT | `_github-pages-challenge-diego-palla` | value provided by GitHub, **only if** Pages asks for domain verification | Anti-takeover verification |

Notes:

- The current records (forwarding of `@`/`www` to LinkedIn) must be **replaced**; the redirect only disappears once these records are live.
- Alternative to the four A records: keep only `www` and configure the registrar's domain forwarding `@` → `https://www.diegopalla.com` (301). Choose one approach in MF-05 and record it here.
- Propagation: minutes to 48 h. Verify with `Resolve-DnsInfo www.diegopalla.com -Type CNAME` (or `dig`), then enable **Enforce HTTPS** in GitHub → Settings → Pages.

## 3. User runbook — domain cutover (MF-05, T-023)

1. Confirm the site is green at `https://diego-palla.github.io/diegopalla.com` (MF-04 gates).
2. Registrar control panel → `diegopalla.com` → **DNS zone management** (the exact click-path lives in the owner's private notes).
3. Delete/replace any existing `www` and `@` records (parking, forwarding to LinkedIn).
4. Add the records from §2 (CNAME `www` + A `@`, and the TXT if GitHub requests verification — GitHub shows the exact value under Settings → Pages → Custom domain).
5. In GitHub → Settings → Pages: custom domain `www.diegopalla.com` (the `CNAME` file already declares it), wait for "DNS check successful", then tick **Enforce HTTPS**.
6. Verify `https://www.diegopalla.com` and `https://diegopalla.com` (apex A or redirect) in a clean browser profile; run the production verification (T-024).

## 4. Operational notes

- **Domain renewal:** the renewal details (provider, date, cost) are **never published in this repository**; they live in the owner's private notes. Keep the payment method valid and 2FA on. If the domain ever expires, the site dies with it — GitHub Pages keeps serving at the `github.io` URL. The orchestrator re-checks with the owner at MF-05.
- **CI logs are public**: workflows must never print personal data; the content audit gate covers this.
- **Pages limits:** static output fits comfortably in the artifact size limits; no serverless functions are used.
- **Rollback:** `deploy-pages.yml` deploys the last green `master` build; reverting a commit and pushing restores the previous site (with user confirmation for pushes).
- **NAS runner (pilot from MF-01, T-025):** this repository is the first client of the multi-project `agentic-runner` (vault-manager pending point 5). Registration and a safe no-op dispatch (`confirm=false`, no push) happen in MF-01; without credits the dispatch is preflight-blocked, which is recorded as such, and MFs keep running locally. The `public-content-audit` procedure travels in the dispatch prompt or in the agent image (portability note in the skill). Nothing in this repo depends on the runner.
