# 04 — Content and data policy

**Version:** 0.1 (Phase 0 draft) · **Depends on:** ADR-004 · **Gate:** `CONTENT-01` (skill `public-content-audit`, every MF)

## 1. Principle

The repository and the deployed site are **public**. Any byte committed is a
publication. Therefore only **pre-approved personal facts** may appear anywhere in
the repo, the build output or the deployed site. Anything not in the allowlist
below is forbidden by default and requires explicit user approval to be added.

The policy covers: source code, docs, comments, commit messages, CI logs, test
fixtures, alt texts, meta tags, OG images and build artifacts. It applies to the
entire git history, not just the current tree.

## 2. Allowlist — approved public facts

| Category | Approved value |
| --- | --- |
| Name | Diego Manuel Palla Nogueira |
| Public identity | "Diego Palla" (site byline, copyright line) |
| Current title | SW Engineering Manager (EN); "Engineering Manager" kept untranslated in Spanish and Galician (owner instruction, MF-07 T-036) |
| Current company | Plain Concepts (since Nov 2023 as EM; SDE since Jul 2021) |
| Location | A Coruña, Galicia (city level only) |
| Professional summary | 20 years in IT (owner-approved figure, 2026-12-07; supersedes the profile's "17"); .NET architect/developer (still cited in the detailed about copy; the MF-07 short bio drops it and mentions "SW & AI" instead — owner instruction, 2026-12-09); team leadership / engineering management; Agile & Lean; DevOps/DevSecOps practices (source: the owner's LinkedIn export, 2026-12-07) |
| Education | Universidade da Coruña — Ingeniero Técnico Informático de Sistemas (2000–2005) and Ingeniero Informático (2005–2011). The Azure IoT Bootcamp (2019) was removed from the copy and from this allowlist in MF-07 (T-036) once no content cited it |
| Skills & practices | The owner's MF-07 list (owner instruction recorded 2026-12-09, docs/08-tasks.md T-035), labels language-neutral and identical in the three languages: AI, SDD, DDD, Cloud, DevOps, Delivery, Expectation Management, Communication, Budget Management, Product Ownership, Business Context, Continuous Improvement, Agile, SCRUM, Lean, Feedback Culture, Clean Code, SOLID, YAGNI, Innovation |
| Experience history | The public timeline in `05-information-architecture.md §4` (PC-Bis, Liteyca, Nextgal, MN program, SawadeeSoft, AracnoSoft, Softtek, TOKIOTA, Plain Concepts) |
| Public projects | The projects listed in `05-information-architecture.md §5`, all already public on LinkedIn |
| Languages | Spanish (native), Galician (native), English (full professional) |
| Football coaching | UEFA B coach credential and youth-coach volunteer activity (public on LinkedIn); rendered in the hobbies section since MF-07 (T-035) |
| Photo | The owner-provided profile photo (staged at `../assets/diego-palla-profile.jpg` until MF-03 copies it in) |
| Links | `https://es.linkedin.com/in/diegopalla` · `https://github.com/diego-palla` · Twitter/X when the handle is provided |
| Site facts | Domain `www.diegopalla.com`; hosting on GitHub Pages |

## 3. Forbidden — never in the repo

- Personal e-mail addresses (any of them), phone numbers, WhatsApp/Telegram handles.
- Home address, exact workplace address, birth date, ID/document numbers, family data.
- Credentials, tokens, keys of any kind (see also the `secret-audit` patterns in the `public-content-audit` skill). The single exception is the Actions secret `STAGING_DEPLOY_TOKEN`: it lives in GitHub and only its name and scope are referenced (§4 rule 6).
- Registrar and commercial data: domain provider name, renewal dates, pricing and any registrar account details (they live in the owner's private notes outside the repo, per `11-infrastructure.md`).
- Client-confidential details from any employer or project (internal names, infra, incidents, budgets).
- Internals of private repositories (`vault-manager`, `agentic-runner`): name-only references need explicit user approval first (progress.md pending point 4).
- Anything not listed in §2.

## 4. Rules of operation

1. **Adding new public facts** requires updating this allowlist (a docs change the
   user approves) before the fact exists anywhere in the repo.
2. **Every MF closes with the `public-content-audit` skill**: `SECRET_SCAN=CLEAN`
   and `CONTENT_SCAN=CLEAN` recorded in `docs/progress.md`. A hit blocks the MF.
3. **Fixing a leak** in a public repo is not "delete the commit": the fact is
   already published. The orchestrator stops, informs the user and follows their
   decision (history rewrite is a user-approved, coordinated operation).
4. **CI logs are public too**: workflows must never echo personal data or run
   steps with `set -x` around sensitive material.
5. The owner's personal notes (registrar pricing, renewal decisions, conversation
   summaries) live **outside** this repository, in the parent local folder, and
   are never committed.
6. **Actions secrets:** the repository's only secret is `STAGING_DEPLOY_TOKEN`
   (ADR-007, 2026-12-14), created and stored by the owner in GitHub Actions. The
   repository may contain its **name** and **scope** only: workflows reference
   `${{ secrets.STAGING_DEPLOY_TOKEN }}` and the scope is documented in
   `11-infrastructure.md §7`. Its value, any fragment of it, or a log that prints
   it is forbidden.
