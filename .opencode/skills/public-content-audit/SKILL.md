---
name: Public content audit
description: Scan the diff and the working tree of this public repository for secrets and for personal data outside the allowlist, without revealing values; mandatory gate before closing any MF.
---

## Goal

Deterministic and repeatable gate for a **public** repository: nothing private may
reach the repo, the build output or the CI logs. It has two parts: the classic
secret scan and the personal-data scan against the allowlist of
`docs/04-content-and-data-policy.md`.

## Hard rules

- **Never print a value.** Use `git grep -l` / `Select-String -Quiet` / `grep -l`: they return file names, never the line.
- If you find a match, **do not paste it** anywhere. Check locally whether it is a legitimate allowlisted fact or a leak.
- Placeholders (`CHANGE_ME`, `<...>`, example data in tests) are not secrets but must be reviewed.
- A real leak in a public repo is **already published**: stop, inform the user and follow their decision. Do not "fix" it silently.
- The gate result is recorded in `docs/progress.md` as `SECRET_SCAN=CLEAN|HITS` and `CONTENT_SCAN=CLEAN|HITS`. With any HITS, the MF is not closed.

## Part 1 — Secret patterns (blocking)

```
ghp_[A-Za-z0-9]{20,}          github_pat_[A-Za-z0-9_]{20,}
AGE-SECRET-KEY-[A-Z0-9]{20,}  -----BEGIN [A-Z ]*PRIVATE KEY-----
glpat-[A-Za-z0-9_-]{20,}      sk-[A-Za-z0-9]{20,}
xox[baprs]-[A-Za-z0-9-]{10,}
```

Manual review of `(?i)(password|passwd|token|secret|api[_-]?key)\s*[:=]` occurrences.
Usual exclusions: `node_modules/`, `dist/`, `.astro/`, lock files.

## Part 2 — Personal-data patterns (blocking)

```powershell
# e-mail addresses (none are allowlisted in this repo)
$pat  = '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'
# Spanish phone numbers (mobile/landline, with or without +34/0034)
$pat += '|(\+34|0034)?[\s.-]?[6789]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}'
# AWS-style keys and similar identifiers that should not exist here
$pat += '|AKIA[0-9A-Z]{16}'
```

The owner's commit identity in git config is **not** part of the tree scan; if
an e-mail address appears inside a tracked file, that is a finding to review
with the user.

Beyond the patterns, review the MF diff against the allowlist categories
(`04-content-and-data-policy.md §2–§3`): new names, employers, links or facts
that are not in the allowlist are findings even without a pattern match.

## Procedure — Windows / PowerShell (from the repo root)

```powershell
$secret = 'ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AGE-SECRET-KEY-[A-Z0-9]{20,}|BEGIN [A-Z ]*PRIVATE KEY|glpat-[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9]{20,}'
$data = '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|(\+34|0034)?[\s.-]?[6789]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}|AKIA[0-9A-Z]{16}'
$exclude = '\\\.git\\|\\node_modules\\|\\dist\\|\\\.astro\\|language-guard-allowlist\.txt'

$hits = @()
$tracked = git grep -lE "$secret|$data" -- . 2>$null
if ($LASTEXITCODE -eq 0 -and $tracked) { $hits += $tracked }
$hits += Get-ChildItem -Recurse -File -Force |
  Where-Object { $_.FullName -notmatch $exclude } |
  Where-Object { Select-String -Path $_.FullName -Pattern "$secret|$data" -Quiet -ErrorAction SilentlyContinue }
$hits = $hits | Select-Object -Unique
if ($hits) { "SECRET_SCAN/CONTENT_SCAN=HITS"; $hits } else { 'SECRET_SCAN=CLEAN · CONTENT_SCAN=CLEAN' }
```

Every hit is then adjudicated manually against the allowlist: allowlisted facts
(e.g. links to public sites) are recorded as reviewed; everything else is a leak.

## Additional checks

- CI workflow logs must not contain values or run `set -x` steps around content.
- `docs/04-content-and-data-policy.md` is the only place new facts are approved: if
  the user approves a new public fact, update the allowlist first, then the content.

## Portability (NAS agentic runner)

When the NAS `agentic-runner` executes MFs of this project, this skill must travel
with the dispatch: either the agent image includes it, or the orchestrator passes
the procedures above verbatim in the prompt. Without it, a runner-side MF cannot
close with `SECRET_SCAN=CLEAN` / `CONTENT_SCAN=CLEAN`.

## When to run it

- Before closing **every** MF (the orchestrator runs it even when no other role is active).
- Before any push that adds files or changes docs, workflows or content.
