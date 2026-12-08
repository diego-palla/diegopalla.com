# `src/assets/`

## `diego-palla-profile.jpg`

The owner's **real profile photo** (JPEG, ~29 KB source), provided by the owner and
committed on 2026-12-08. It replaces the abstract placeholder that MF-03 used to
verify the pipeline end to end.

The component (`src/components/LandingPage.astro`) imports the image from this
exact path, so replacing it needs no code change: Astro's `<Image>` pipeline
(resize to 480 px, re-encode to its optimized format, explicit `width`/`height`
attributes, lazy loading and the localized `alt` from the dictionaries) applies
automatically. The build output must stay within the ≤ 100 KB budget (T-016).
A square source image keeps the circular hero rendering as designed.
