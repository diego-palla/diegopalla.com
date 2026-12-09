# MF-07 review screenshots (T-037)

Full-page captures of the MF-07 design (palette model (a), 72rem banded
layout, in-page menu, floating contact menu, skills/methodology/hobbies
sections), taken on 2026-12-09 against the production build served by
`astro preview` (Playwright Chromium 1280x800, `colorScheme` emulation for the
theme, scroll settled before capture).

| File | Route | Theme |
| --- | --- | --- |
| `en-light.png` / `en-dark.png` | `/` | light / dark |
| `es-light.png` / `es-dark.png` | `/es/` | light / dark |
| `gl-light.png` / `gl-dark.png` | `/gl/` | light / dark |

They are review evidence for the owner's visual sign-off (T-037); they contain
only allowlisted site copy and the approved profile photo. Regenerate with a
Playwright script equivalent to the one recorded in the MF-07 report
(`docs/progress.md`): navigate each route with the desired color scheme,
settle the scroll position, then `screenshot({ fullPage: true })`.
