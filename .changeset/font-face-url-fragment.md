---
"@stlite/kernel": patch
"@stlite/react": patch
"@stlite/browser": patch
"@stlite/desktop": patch
"@stlite/sharing": patch
---

Keep the fragment of `theme.fontFaces` URLs served from `app/static/`, so faces in a font collection can be selected, e.g. `url = "app/static/collection.ttc#Bold"`. The fragment was dropped when the font file was loaded from the kernel.
