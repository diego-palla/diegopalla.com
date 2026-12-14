# 11 — Infrastructure

**Version:** 0.2 (Phase 0, privacy-corrected 2026-12-07) · **Depends on:** ADR-002 · **Owner of this runbook:** the user (registrar operations are never executed by agents)

> The registrar's name, renewal date and pricing are **deliberately not published**
> in this repository (see `04-content-and-data-policy.md`); they live in the owner's
> private notes outside the repo. This document stays registrar-generic.

## 1. Topology

| Piece | Choice |
| --- | --- |
| Repository | `github.com/diego-palla/diegopalla.com` — **public**; `master` is production and `staging` is integration (staging-first delivery, §7; `staging` becomes the default branch once the owner applies the MF-09 settings) |
| CI | GitHub Actions on **GitHub-hosted** `ubuntu-latest`, Node 22 (free for public repos; no NAS runner needed for CI) |
| Hosting | GitHub Pages, published by Actions from `dist/` |
| Certificate | Let's Encrypt, issued by GitHub after the custom domain resolves; **Enforce HTTPS** enabled manually |
| Domain | `diegopalla.com` at a third-party registrar; DNS managed by the owner in the registrar's panel (renewal covered via the owner's private notes) |
| Secrets | **One Actions secret by name only:** `STAGING_DEPLOY_TOKEN` (§7, MF-09). No SOPS, no environments; the value never enters the repository (public repo) |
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

Since MF-09 the deploy is automatic: a push to `staging` dispatches it (§7).

## 7. Staging-first delivery workflow (MF-09)

Approved model: ADR-007. `staging` is the integration point; production only
receives promoted merges.

| Piece | Choice |
| --- | --- |
| Default branch | `staging` (repository setting, owner-executed; `agentic-runner` PRs target the default branch, so no runner change is needed) |
| Production | `master`, fed only by promoted `staging` merges |
| Protection | The ruleset targets `refs/heads/master` and `refs/heads/staging` **explicitly** (not `~DEFAULT_BRANCH`): pull request + the required check `Build and language gates` on both |
| CI | `.github/workflows/ci.yml` runs on push and pull requests for `master` **and** `staging` |
| Integration deploy | `.github/workflows/deploy-staging.yml`: on every push to `staging` it dispatches the staging site deploy in `diego-palla/webstg.diegopalla.com` (that repository clones the branch and publishes it, §6) |
| Promotion | `.github/workflows/promote.yml` (manual, confirmed): opens or reuses the `staging` -> `master` PR, waits for its checks and merges it; the push to `master` triggers the production deploy |
| Revert | `.github/workflows/revert-staging.yml` (manual, PR number) or the GitHub UI revert: the revert PR targets `staging`, and merging it redeploys staging |
| Production deploy | `.github/workflows/deploy-pages.yml` stays `master`-only |

### The Actions secret `STAGING_DEPLOY_TOKEN`

The first secret of this repository (ADR-007 decision 2): a **fine-grained
personal access token** created by the owner and stored as the Actions secret
`STAGING_DEPLOY_TOKEN`. Only its name and scope are published
(`04-content-and-data-policy.md §4`); its value never enters the repository,
the logs or the docs.

| Repository | Permissions |
| --- | --- |
| `diego-palla/diegopalla.com` | Contents: read/write · Pull requests: read/write · Actions: read/write (fallback `deploy-pages.yml` dispatch) |
| `diego-palla/webstg.diegopalla.com` | Actions: read/write (dispatch its deploy workflow) |

The owner sets the expiry and rotates the token by replacing the secret value;
no workflow change is needed.

### Owner runbook (one-time, in this order)

1. Merge the MF-09 pull request into `master` (the workflows and this runbook land there first).
2. Create the fine-grained token with the scopes above and store it as
   Settings -> Secrets and variables -> Actions -> `STAGING_DEPLOY_TOKEN`.
3. Sync the integration branch:
   `git checkout staging && git merge master && git push origin staging`.
4. Settings -> General -> Default branch -> `staging`.
5. Settings -> Rules -> Rulesets: edit the `master` ruleset so it targets
   `refs/heads/master` and `refs/heads/staging` explicitly (keep the
   pull-request rule and the required `Build and language gates` check).
6. Confirm the staging repository's deploy workflow file (`deploy.yml`
   assumed, display name "Deploy staging"); if it differs, dispatch with
   `-f staging_workflow=<file>`.

### Promotion runbook

```sh
# promote the current staging head to production
gh workflow run promote.yml -f confirm=true

# fallback: force the production deploy if its push event was ever suppressed
gh workflow run promote.yml -f confirm=true -f force_deploy=true
```

The promotion merges with a merge commit after the required check, so `master`
keeps the promotion log.

### Revert runbook

```sh
# revert a merged staging PR: opens a revert PR against staging
gh workflow run revert-staging.yml -f pr=123
# review and merge the revert PR it opens (base staging): staging redeploys
```

GitHub UI alternative: open the merged PR -> Revert -> the revert PR targets
`staging` -> merge it. Conflicts are resolved by hand on the revert branch.
One revert per PR: the workflow fails if `revert/pr-<n>` or its pull request
already exists (delete them first, or use the UI flow).

### End-to-end verification (T-032, owner-executed once the settings are live)

1. Open a trivial agent PR: it targets `staging`.
2. Merge it: `deploy-staging.yml` runs and https://webstg.diegopalla.com changes
   within minutes.
3. Revert it: the revert PR targets `staging`; merge it and the staging site
   returns to the previous state.
4. Promote: the `staging` -> `master` PR opens, passes the check and merges; the
   production deploy runs and https://www.diegopalla.com shows the change.

Record the run URLs in `docs/progress.md` (pending point).
