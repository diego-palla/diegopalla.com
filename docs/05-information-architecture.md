# 05 — Information architecture

**Version:** 0.1 (Phase 0 draft) · **Depends on:** `02-specification.md`, `04-content-and-data-policy.md`, ADR-003, ADR-005

## 1. Pages and routes

| Route | Language | Content |
| --- | --- | --- |
| `/` | English (default, unprefixed) | Landing with all sections |
| `/es/` | Spanish | Same landing, translated |
| `/gl/` | Galician | Same landing, translated |
| `/404` (and per-language fallback) | Active language | Localized "not found" with home link |

One landing page, seven anchor sections (MF-07): `#about`, `#skills`,
`#methodology`, `#experience`, `#projects`, `#hobbies`, `#contact` (FR-01).
The header shows the identity, the language switcher and the theme toggle; an
in-page section menu under the header links every section (MF-07, T-034); a
floating contact menu in a viewport corner repeats the contact links
(MF-07, T-034; both landing-only); the footer shows the copyright line, the
license note and the source link to the GitHub repository.

## 2. Content model (Astro content collections + i18n dictionaries)

| Collection / file | Schema (zod) | Notes |
| --- | --- | --- |
| `src/content/about.<lang>.md` | `summary: string`, optional `paragraphs: string[]` | Owner-editable bio; no strings inside components |
| `src/content/skills.<lang>.json` | clusters: `id, area ('skills'|'methodology'), title, items[]` | MF-07 (T-035): the owner-approved practice list, labels language-neutral |
| `src/content/hobbies.<lang>.md` | `lang`, body | MF-07 (T-035): drafted from the allowlisted football-coaching facts |
| `src/content/experience.<lang>.json` | entries: `role, org, start, end?, location, note?` | Timeline data, one file per language |
| `src/content/projects.<lang>.json` | entries: `title, description, tech[], url?, featured` | Public projects only (see §5) |
| `src/i18n/{en,es,gl}.ts` | identical key sets (`typeof en` enforced) | UI strings: nav labels, section titles, footer, 404 |

Dictionary completeness (same keys in the three languages) is a unit gate
(UNIT-01) — a missing key fails the build, not the reader.

## 3. Approved section copy sources

All copy is derived **only** from the allowlisted facts in
`04-content-and-data-policy.md §2`. The MF-02 Implementer drafts the three
language versions from those facts; the user reviews Spanish and Galician
(native) and may rewrite any file afterwards — that is the permanent editing
mechanism (US-05).

## 4. Experience timeline — approved facts

MF-07 (T-033): the three newest entries render prominently on the timeline;
the ten older ones compress into a compact list (role, organization, start).

| Period | Role | Organization | Location |
| --- | --- | --- | --- |
| 2023-11 → present | Engineering Manager | Plain Concepts | A Coruña |
| 2021-07 → present (SDE track) | Software Development Engineer | Plain Concepts | A Coruña |
| 2018-06 → 2021-07 | Development & Cloud Architect | TOKIOTA | A Coruña |
| 2017-09 → 2018-05 | Team Leader | Softtek | A Coruña |
| 2015-10 → 2017-09 | Project Manager — Inditex (warehousing maintenance, IMMS) | Softtek | Arteixo |
| 2015-03 → 2015-09 | Project Leader (.NET, SCRUM, TeamCity, Octopus, JIRA) | Softtek | A Coruña |
| 2014-11 → 2015-03 | Software Engineer | Softtek | A Coruña |
| 2014-04 → 2014-11 | Software Engineer | AracnoSoft | A Coruña |
| 2013-03 → 2014-02 | Software Engineer | SawadeeSoft Limited | Dublin |
| 2012-02 → 2013-02 | IT Analyst — Project Programmer (mobility + web integration) | MN program Software de gestión | A Coruña |
| 2008-10 → 2012-02 | Team Leader | Nextgal Soluciones Informáticas | A Coruña |
| 2007-07 → 2008-10 | Software Developer | Liteyca | A Coruña |
| 2005-08 → 2006-02 | Computer Technician | PC-Bis | A Coruña |

## 5. Projects — approved for the MVP cards

Public projects (already public on the owner's LinkedIn profile). MF-07
(T-033): the featured ones render as cards; the rest render in a compact
"more projects" list.

| Project | Description (source) | Link |
| --- | --- | --- |
| LaLiga DSP | Data science platform engagement, 2020–2021 | — |
| IMMS — Inditex | Maintenance management system, 2015–2017 | — |
| WorldRemit Services | Delivery for WorldRemit (Softtek contractor), 2014–2015 | worldremit.com |
| MN Agenda (Android / iOS) | Apps syncing contacts, notes and tasks with the MNprogram server, 2013 | Google Play / App Store |
| MNProgramWeb | Web-based CRM, 2012–2013 | mnprogramweb.net |
| Bicicoruña | Bicycle community site, 2009 | bicicoruna.es |
| Nextgal | IT services site, 2009 | nextgal.es |
| Switch Poker / Switch Poker Network | Mobile poker platform work | switchpoker.com |

**Pending explicit approval (not in MVP until approved):** name-only references
to `vault-manager` (zero-knowledge password manager, private) and
`agentic-runner` (NAS agentic MF runner, private) — see progress.md pending
point 4.

## 6. Assets

- Profile photo: `../assets/diego-palla-profile.jpg` (local staging outside the
  repo) → copied to `src/assets/` and optimized in MF-03 (T-016).
- Favicon set (SVG + PNG fallbacks) generated in MF-04 (T-021).
- Decorative inline SVG diagrams for `#skills` and `#methodology` (MF-07,
  T-035): abstract, `aria-hidden`, token-colored, no text inside; no new
  raster imagery.
- No other personal imagery in the MVP.
