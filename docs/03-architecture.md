# 03 — Architecture

**Version:** 0.1 (Phase 0 draft) · **Depends on:** ADR-001, ADR-002, ADR-003

## 1. Shape

A **static site**: no backend, no database, no server code, no secrets. Astro
compiles pages, content collections and components into plain HTML/CSS (+ one
tiny optional JS island) once at build time; GitHub Actions publishes the
`dist/` output to GitHub Pages; the registrar's DNS points the domain at it.

```mermaid
flowchart LR
  subgraph repo["Public repository (GitHub)"]
    src["Astro source\nsrc/pages · src/content · src/i18n · src/components"]
    ci["GitHub Actions: npm ci → astro check → build → vitest → Playwright/axe"]
  end
  build["dist/ (static HTML/CSS/JS)"]
  pages["GitHub Pages\ndiego-palla.github.io/diegopalla.com"]
  dns["Registrar DNS\nCNAME www → diego-palla.github.io\nA @ → 185.199.108-111.153"]
  user["Visitor\nhttps://www.diegopalla.com"]

  src --> ci --> build --> pages
  dns --> pages
  user --> dns
```

## 2. Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Astro 5, `output: 'static'` | Zero-JS baseline; islands only where justified (ADR-001) |
| Language | TypeScript (strict) | `astro check` is a gate |
| Content | Astro content collections (zod schemas) | Copy as Markdown/TS, owner-editable |
| i18n | Route-based: EN at `/` (default, unprefixed), ES at `/es/`, GL at `/gl/` | `hreflang` + `x-default`; dictionaries in `src/i18n/` (ADR-003) |
| Styling | Vanilla CSS custom properties as design tokens | Light/dark themes via `prefers-color-scheme` + toggle (ADR-005) |
| Fonts | System font stack (or self-hosted woff2 if a face is really needed) | No external font CDNs (NFR-04) |
| Build | Vite (bundled with Astro) | `npm run build` < 60 s (NFR-06) |
| Tests | Vitest (unit) + Playwright (E2E + axe) + Lighthouse | See `06-test-plan.md` |

## 3. Repository layout

```
/
├── public/                 # favicon set, robots.txt, CNAME (www.diegopalla.com)
├── src/
│   ├── components/         # Header, Footer, LanguageSwitcher, ProjectCard, Timeline…
│   ├── content/            # Markdown collections: about, experience, projects (ES/GL/EN)
│   ├── i18n/               # UI string dictionaries: es.ts, gl.ts, en.ts
│   ├── layouts/            # BaseLayout (meta, theme, skip-link)
│   ├── pages/              # index.astro (EN), es/index.astro, gl/index.astro, 404.astro
│   └── styles/             # tokens.css, base.css
├── e2e/                    # Playwright specs (QA-owned)
├── scripts/                # language_guard.py (+ CI helpers)
├── docs/                   # this SDD artifact set
└── .github/workflows/      # ci.yml, deploy-pages.yml (DevOps-owned)
```

## 4. Key flows

**Build/deploy:** push to `master` → `ci.yml` gates → `deploy-pages.yml` builds and
publishes the artifact to Pages ( Actions `configure-pages`/`upload-pages-artifact`/
`deploy-pages`). The custom domain lives in `public/CNAME`; GitHub issues the
Let's Encrypt certificate after DNS resolves; **Enforce HTTPS** is then enabled in
the Pages settings.

**Theme:** CSS custom properties on `:root` and `[data-theme="dark"]`; an inline
script sets the initial theme before first paint (no flash); the toggle island
updates the attribute and persists the choice in `localStorage`. With JS
disabled the site follows `prefers-color-scheme` via pure CSS media queries.

**Content edit:** owner edits `.md`/`.ts` under `src/content/` or `src/i18n/` →
build validates via zod schemas → deploy publishes. No component changes
(US-05, NFR-07).

## 5. Constraints and non-goals

- No SSR, no client framework, no CMS, no form backend, no search.
- No third-party runtime requests of any kind (fonts, analytics, embeds).
- The repo is the only source of truth: everything in it is public; the deployed
  site can never contain anything that is not safe to be public
  (`04-content-and-data-policy.md`).
