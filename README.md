# diegopalla.com — Personal website (SDD project)

Public personal website of Diego Manuel Palla Nogueira: a static, trilingual hub
(about, experience, projects, contact) served on GitHub Pages under
**www.diegopalla.com**, built with a *Spec-Driven Development* workflow.

> **Status:** see [`docs/progress.md`](docs/progress.md) for the current state and the next micro-phase.

## Base decisions (frozen in this iteration)

| Decision | Value |
| --- | --- |
| Purpose | Personal hub: about, experience, projects and contact links |
| Site type | Static, zero-JS baseline; no backend, no database, no secrets |
| Stack | Astro 5 + TypeScript (Vite build), Node 22 |
| Content | Markdown/TS content collections with user-editable copy |
| Languages | English (default, served at `/`), Spanish (`/es/`) and Galician (`/gl/`) |
| Hosting | GitHub Pages (public repo `diego-palla/diegopalla.com`), deployed by GitHub Actions |
| Domain | `www.diegopalla.com` via the registrar's DNS (CNAME); registrar changes are executed only by the owner |
| Quality gates | WCAG 2.2 AA + Lighthouse ≥ 90 in the four categories, per language route |
| Privacy | No analytics, no cookies, no third-party requests; personal data limited to the allowlist in [`docs/04-content-and-data-policy.md`](docs/04-content-and-data-policy.md) |
| License | Code: MIT · Site content: © Diego Palla, all rights reserved |
| Commit identity | The owner's, configured locally in git (never committed) |
| Out of MVP | Blog, analytics, CV PDF, contact form/e-mail, private-project details |

## Artifact index

| Document | Content |
| --- | --- |
| [`docs/01-product-brief.md`](docs/01-product-brief.md) | Purpose, audience, scope and principles |
| [`docs/02-specification.md`](docs/02-specification.md) | User stories, functional and non-functional requirements, acceptance criteria |
| [`docs/03-architecture.md`](docs/03-architecture.md) | Static architecture, build and deploy pipeline |
| [`docs/04-content-and-data-policy.md`](docs/04-content-and-data-policy.md) | Personal-data allowlist and public-repository rules |
| [`docs/05-information-architecture.md`](docs/05-information-architecture.md) | Pages, sections, URL map, content model and approved facts |
| [`docs/06-test-plan.md`](docs/06-test-plan.md) | Testing strategy and CI gates |
| [`docs/07-plan.md`](docs/07-plan.md) | Phases and micro-phase map |
| [`docs/08-tasks.md`](docs/08-tasks.md) | Backlog broken down and executable by an agent |
| [`docs/09-agentic-workflow.md`](docs/09-agentic-workflow.md) | Micro-phases, rules and templates of the agentic flow |
| [`docs/10-agent-roles.md`](docs/10-agent-roles.md) | Available agents, roles, coordination and escalation |
| [`docs/11-infrastructure.md`](docs/11-infrastructure.md) | GitHub Pages, DNS runbook and CI |
| [`docs/progress.md`](docs/progress.md) | Execution status and log |
| [`docs/language.md`](docs/language.md) | Repository language policy |
| [`AGENTS.md`](AGENTS.md) | Persistent OpenCode instructions for this repo |
| [`docs/adr/`](docs/adr/) | Architectural decisions (ADR-001 … ADR-005) |
| [`.opencode/agents/`](.opencode/agents/) | Custom agents: `orchestrator`, `qa`, `implementer` and `devops` |
| [`.opencode/commands/flow.md`](.opencode/commands/flow.md) | `/flow MF-xx` command: selects `orchestrator` and runs one micro-phase |
| [`.opencode/skills/`](.opencode/skills/) | On-demand skills: `public-content-audit` |

## Agentic workflow

1. Review and approve the artifacts (brief, spec, policy, plan, tasks, ADRs).
2. Run **one micro-phase at a time** following `docs/09-agentic-workflow.md` (`/flow MF-xx`).
3. Verify the MF gates and update `docs/progress.md`.
4. Wait for approval before the next MF. Every change keeps the spec → task → test traceability.

## Local development

Requirements: Node 22 (ADR-001) and npm.

```bash
npm ci           # install the exact dependency tree from package-lock.json
npm run dev      # dev server at http://localhost:4321
npm run check    # astro check (TypeScript strict)
npm run build    # static production build into dist/
npm run preview  # serve the built site locally
```

The GitHub Pages preview build sets `BASE_PATH=/diegopalla.com` (the site is
served from a subdirectory there); production serves from the domain root. Both
cases are handled by `astro.config.mjs`.

### VS Code

Open the repository folder in VS Code:

- **F5** → `Astro: dev server` starts the dev server and opens the browser.
- **Terminal → Run Task** → `gates: all` runs `astro check`, the build and the
  language guard; `astro: dev`, `astro: check`, `astro: build` and
  `guard: language` are available individually.
- `Python: language guard` (F5) debugs the guard against the whole tree.
- Recommended extensions are declared in `.vscode/extensions.json` (Astro,
  Python).

### Gates

| Gate | Command |
| --- | --- |
| BUILD-01 | `npm run check && npm run build` |
| UNIT-01 | `npm test` (Vitest; dictionary completeness + collection invariants) |
| E2E-01…04 | `npm run test:e2e` (Playwright, config in `e2e/playwright.config.ts`; builds and serves `dist/` first) |
| LANG-01 | `git add -A && python scripts/language_guard.py --check` |
| CONTENT-01 | `public-content-audit` skill (secret + personal-data scan) |

The language guard reads `git ls-files`, so new files must be staged
(`git add -A`) before `--check`. See [`docs/06-test-plan.md`](docs/06-test-plan.md)
for the full gate list and [`docs/language.md`](docs/language.md) for the
language policy.

## License

- **Code:** MIT, © 2026 Diego Palla (see [`LICENSE`](LICENSE)).
- **Site content** (copy, translations and images): © 2026 Diego Palla, all
  rights reserved. Do not reuse without permission.
