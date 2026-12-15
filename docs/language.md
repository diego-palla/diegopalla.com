# Language policy

## Rule

Everything that lives in the repository is written in **English**: code, identifiers, comments, test names, documentation, configuration, workflow names, agent prompts and commit messages. Conversation with the user can happen in any language, but committed artifacts are always English.

## Site copy exception

The website ships its user-facing content in **Spanish, Galician and English**
(ADR-003). Those strings are not covered by this policy: they live in:

- `src/content/**` — Markdown/TS content collections (about, experience, projects),
- `src/i18n/**` — UI string dictionaries (`es`, `gl`, `en`).

Both paths are permanently allowlisted for Spanish and Galician. Everything else
stays English.

## History

Commits created before this policy stay as they are. No history rewriting.

## Glossary

Use these translations consistently so a term is never half-translated.

| Spanish | English |
| --- | --- |
| micro-fase (`MF`) | micro-phase (keep the `MF` prefix: `MF-05`) |
| compuerta | gate |
| hallazgo | finding |
| informe | report |
| flujo | flow |
| orquestador | orchestrator |
| implementador | implementer |
| dominio | domain |
| renovación | renewal |
| galería / cuadrícula | grid |

Acronyms and product names stay as they are: `DNS`, `CNAME`, `HTTPS`, `Lighthouse`,
`axe`, `WCAG`, `SEO`, `MF`, `ADR`.

## Guardrail

`scripts/language_guard.py` (ported in MF-01, task T-007) enforces this in CI:

- `python scripts/language_guard.py --report` lists files that look Spanish with their score.
- `python scripts/language_guard.py --check` fails when a Spanish-looking file is not allowlisted.
- `scripts/language-guard-allowlist.txt` lists intentional exceptions (`src/content/**`, `src/i18n/**`); it only grows when the user approves it.
- A file that intentionally quotes another language can opt out with a `language-guard: allow` marker in its first lines.

The heuristic is intentionally simple (Spanish-only characters or a minimum number
of Spanish function words). It can miss short snippets and flag loanwords; the
allowlist and the marker handle the exceptions.

Non-ASCII test data: outside the allowlisted content paths, write it as escapes
(`"\u00e9"`) or use a non-Spanish character. The pre-commit hook
(`.githooks/pre-commit`, enabled with `git config core.hooksPath .githooks`) runs
this guard and a secret scan before every commit.
