---
"@stlite/kernel": minor
"@stlite/react": minor
"@stlite/browser": minor
"@stlite/desktop": minor
"@stlite/sharing": minor
"@stlite/cli": minor
"@stlite/cloudflare": minor
---

Rebase the Streamlit fork onto 1.69.0, picking up everything upstream shipped across 1.66 through 1.69, such as `st.card` and `st.grid`.

Streamlit changed its default light and dark themes, so apps that don't set their own theme colors look slightly different. For example, inline code now uses the body text color instead of green. Set `theme.codeTextColor` and the other `theme.*` options to choose your own colors.

Streamlit config options set through `STREAMLIT_*` environment variables, such as `STREAMLIT_THEME_BASE`, now take effect, except in `@stlite/cloudflare`. They were ignored before, so an app that already sets one may look or behave differently.

Shared frontend dependencies in `packages/*` follow upstream: `protobufjs` ^8.8.1, `react-helmet-async` ^3.2.0, `re-resizable` ^6.11.3, `vite` ^8.4.2, `vitest` ^5.1.2, `vite-plugin-dts` ^5.1.2, `oxfmt` ^0.82.0, `oxlint` ^1.97.0. `@stlite/react` stays on Vite 7.
