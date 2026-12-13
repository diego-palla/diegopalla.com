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
| Agentic runner | Local by default; the NAS `agentic-runner` is registered and verified in MF-01 (T-025) as the multi-project pilot (safe no-op dispatch green, 2026-12-07) |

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
5. In GitHub → Settings → Pages: custom domain `www.diegopalla.com` (the `public/CNAME` file is added as part of this cutover), wait for "DNS check successful", then tick **Enforce HTTPS**.
6. Verify `https://www.diegopalla.com` and `https://diegopalla.com` (apex A or redirect) in a clean browser profile; run the production verification (T-024).

## 4. Operational notes

- **Domain renewal:** the renewal details (provider, date, cost) are **never published in this repository**; they live in the owner's private notes. Keep the payment method valid and 2FA on. If the domain ever expires, the site dies with it — GitHub Pages keeps serving at the `github.io` URL. The orchestrator re-checks with the owner at MF-05.
- **CI logs are public**: workflows must never print personal data; the content audit gate covers this.
- **Pages limits:** static output fits comfortably in the artifact size limits; no serverless functions are used.
- **Rollback:** `deploy-pages.yml` deploys the last green `master` build; reverting a commit and pushing restores the previous site (with user confirmation for pushes).
- **NAS runner (pilot from MF-01, T-025):** this repository is the first client of the multi-project `agentic-runner` (vault-manager pending point 5). Registration and a safe no-op dispatch (`confirm=false`, no push) are verified in MF-01 (§4). The `public-content-audit` procedure travels in the dispatch prompt or in the agent image (portability note in the skill). Nothing in this repo depends on the runner.

### Agentic runner (T-025)

Registration of `diego-palla/diegopalla.com` with the NAS `agentic-runner` (`diego-palla/agentic-runner`, workflow `agentic.yml`). The registration is the `.agentic-runner.json` file at the repository root, which lists the paths the agent may not modify.

Prerequisites before any dispatch:

- The remote repository `diego-palla/diegopalla.com` exists (T-002) and `agentic-runner` has `TARGET_PAT` with `Contents: write` and `Pull requests: write` on it.
- An authenticated `gh` CLI (or the web UI), and credits or a subscription for the `go` profile: the model preflight fails with 401/403 without an active Go subscription or balance.

Exact safe dispatch (no-op: `confirm=false` checks out the target repo and verifies the agent image, but never runs the MF nor creates a PR; never use `confirm=true` for this test):

```sh
gh workflow run agentic.yml --repo diego-palla/agentic-runner \
  -f target_repo=diego-palla/diegopalla.com \
  -f mf=MF-01 \
  -f profile=go \
  -f confirm=false
```

Equivalent web form: Actions -> Agentic Runner -> Run workflow with `target_repo=diego-palla/diegopalla.com`, `mf=MF-01`, `profile=go`, `confirm=false`.

**Status (2026-12-07): verified.** `TARGET_PAT` has access to the repository, the Go subscription is active and the safe no-op dispatch succeeded (2026-12-07; see the `Agentic Runner` workflow history in `diego-palla/agentic-runner`): checkout, protected paths resolved, image and profile verified; no micro-phase run and no PR, as expected with `confirm=false`. Real MFs can be dispatched from now on; the runner opens `agent/<mf>-<run_id>` pull requests and never pushes to `master`.

## 6. Staging environment (MF-08)

| Piece | Choice |
| --- | --- |
| URL | https://webstg.diegopalla.com |
| Hosting | Second GitHub Pages site from the public repo `diego-palla/webstg.diegopalla.com` |
| DNS | CNAME `webstg` -> `diego-palla.github.io` (owner-executed) |
| Source | The `staging` branch of `diego-palla/diegopalla.com` (manual updates) |
| Deploy | Workflow in the staging repo: plain `git clone` of the staging branch (no cross-repo token), build with `PUBLIC_STAGING=true`, `robots.txt` replaced with `Disallow: /`, deploy to its own Pages (the custom domain is configured in the staging repo Settings, not via an artifact `CNAME`) |
| Noindex | `noindex` meta + staging robots.txt + the STAGING banner |
| Production | Untouched: the staging workflow never deploys to the production site |

Staging runbook (T-026):

```sh
# in diegopalla.com, update the staging branch from master
git checkout staging && git merge master && git push
# deploy: Actions -> Deploy staging -> Run workflow (in webstg.diegopalla.com)
```
