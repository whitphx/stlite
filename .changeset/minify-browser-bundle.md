---
"@stlite/browser": patch
---

Fully minify the `@stlite/browser` bundle, removing the whitespace and `/* @__PURE__ */` annotations that Vite's library mode kept. This shrinks the published JavaScript by about 22% (about 8% gzipped).
