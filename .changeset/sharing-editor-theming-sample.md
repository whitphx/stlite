---
"@stlite/sharing-editor": patch
---

Add a "Theming & Static Files" sample that themes the app with `.streamlit/config.toml`: a font file hosted with the app under `[[theme.fontFaces]]`, heading and code fonts from Google Fonts stylesheet URLs, and a primary color. It also shows static file serving, with an image from `static/` loaded via `./app/static/` in Markdown and `/app/static/` in `st.image`.
