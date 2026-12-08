# `src/assets/`

## `diego-palla-profile.jpg`

The committed file is an **abstract placeholder**: a warm off-white page with an
Atlantic-teal gradient disc (no human likeness, no text). It exists only so the
whole pipeline — build, image optimization, localized `alt`, lazy loading and
the ≤ 100 KB budget check — is verifiable end to end.

**Swapping in the real photo (owner, at PR review):** copy the real profile
photo over this exact path —

```
src/assets/diego-palla-profile.jpg
```

— and rebuild (`npm run build`). No code change is needed: the component
(`src/components/LandingPage.astro`) imports the image from this path, and
Astro's `<Image>` pipeline (resize to 480 px, re-encode to its optimized
format, explicit `width`/`height` attributes) applies automatically. A square
source image keeps the circular hero rendering as designed.
