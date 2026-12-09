# @stlite/sharing-editor

## 0.90.10

### Patch Changes

- [#2191](https://github.com/whitphx/stlite/pull/2191) [`6d6a486`](https://github.com/whitphx/stlite/commit/6d6a48668d633512e64332afe16eccc3df625ce5) Thanks [@whitphx](https://github.com/whitphx)! - Add a "Theming & Static Files" sample that themes the app with `.streamlit/config.toml`: a font file hosted with the app under `[[theme.fontFaces]]`, heading and code fonts from Google Fonts stylesheet URLs, and a primary color. It also shows static file serving, with an image from `static/` loaded via `./app/static/` in Markdown and `/app/static/` in `st.image`.

## 0.90.9

### Patch Changes

- [#2182](https://github.com/whitphx/stlite/pull/2182) [`2212766`](https://github.com/whitphx/stlite/commit/22127665bb2eea7b1a75ed5b765ef67372c58f56) Thanks [@whitphx](https://github.com/whitphx)! - Add a "components v2" page to the Custom Components sample, with a star-rating component defined inline through `st.components.v2.component`.

- [#2183](https://github.com/whitphx/stlite/pull/2183) [`5f53c62`](https://github.com/whitphx/stlite/commit/5f53c620705886d75090244863562a7bfddbd924) Thanks [@whitphx](https://github.com/whitphx)! - Fix the Custom Components sample, which failed to install its requirements: it is back on `stmol` 0.0.7, because later versions pin `ipywidgets==7.6.3`, whose Jupyter server dependencies (`tornado`, `pyzmq`) have no Pyodide wheels.

## 0.90.8

### Patch Changes

- [#2142](https://github.com/whitphx/stlite/pull/2142) [`8135059`](https://github.com/whitphx/stlite/commit/813505995ba45b2c3b27b46fdb937b42ea6f9ff9) Thanks [@whitphx](https://github.com/whitphx)! - Remove the "Streamlit E2E scripts" sample. It was a copy of Streamlit 1.35.0's E2E test scripts, which Streamlit no longer ships, and some of its pages call APIs that Streamlit has since removed.

- [#2137](https://github.com/whitphx/stlite/pull/2137) [`2ba4a5f`](https://github.com/whitphx/stlite/commit/2ba4a5f29b0df2a75014337cfbe136db159ecc09) Thanks [@whitphx](https://github.com/whitphx)! - Highlight the sample app in the menu again when it is reselected after editing it.

- [#2138](https://github.com/whitphx/stlite/pull/2138) [`bfc7b1d`](https://github.com/whitphx/stlite/commit/bfc7b1dfe8ded9df23398723daeca4d41ff6e537) Thanks [@whitphx](https://github.com/whitphx)! - Update the Streamlit Hello sample to Streamlit 1.65.0's `streamlit hello`, and the Component Gallery and other samples copied from the Streamlit docs to their current versions. The Component Gallery gains pages for ECharts, Mermaid, skeletons, pagination, drawer dialogs and other recent elements, and its Bokeh page is gone because Streamlit removed `st.bokeh_chart`.

## 0.90.7

### Patch Changes

- [#2020](https://github.com/whitphx/stlite/pull/2020) [`0e9ee30`](https://github.com/whitphx/stlite/commit/0e9ee30bc6214830eec88d8f61ffa01f235c604c) Thanks [@whitphx](https://github.com/whitphx)! - Add `@stlite/cli` (npm) and `stlite-cli` (PyPI / uv) — a unified `stlite` CLI with four conversion commands:

  - `stlite share <path>` — convert a local Streamlit project into a Stlite Sharing URL (Node + Python; produce byte-identical URLs across runtimes).
  - `stlite html <path>` — convert into a single self-contained HTML file that loads `@stlite/browser` from JSDelivr (Node + Python; byte-identical output).
  - `stlite web <path>` — convert into a multi-file Stlite web app directory that runs offline on any HTTP server (Node only).
  - `stlite desktop <path>` — convert into a Stlite Desktop project directory with `stlite-manifest.json` (Node only).

  Supporting changes:

  - New `@stlite/app-packager` library extracts the dump-artifacts pipeline (Pyodide vendoring, site-packages snapshot) so both `stlite web`/`desktop` and `@stlite/desktop`'s existing bin can share it.
  - `@stlite/sharing-common` now owns `exportAsHtml` (moved from `@stlite/sharing-editor`) with a parameterized `(appData, { runtimeVersion, debugComment? })` signature, plus a stable `BASE64_DECODER_JS_SOURCE` constant for the embedded HTML decoder. Bug fix: `compress.ts` now uses `.replaceAll` so the URL hash is true base64url; `buffer.ts` uses globals so the package loads in Node.
  - `@stlite/desktop`'s `dump-stlite-desktop-artifacts` bin is **deprecated** (emits a `DeprecationWarning` at startup) in favor of `stlite desktop`. The bin keeps working for one release. Also exposes `dumpManifest` and the manifest schema via `build/electron/manifest.js` (ESM) so `@stlite/cli` can reuse them.

- Updated dependencies [[`0e9ee30`](https://github.com/whitphx/stlite/commit/0e9ee30bc6214830eec88d8f61ffa01f235c604c)]:
  - @stlite/sharing-common@0.91.0

## 0.90.6

### Patch Changes

- [#1999](https://github.com/whitphx/stlite/pull/1999) [`07500cc`](https://github.com/whitphx/stlite/commit/07500cc5e8d054ad0fc9055d7680583e14539f7f) Thanks [@whitphx](https://github.com/whitphx)! - Replace ESLint and Prettier with Oxc (oxlint + oxfmt) for linting and formatting. Dev tooling only — no runtime or API change.

- Updated dependencies [[`07500cc`](https://github.com/whitphx/stlite/commit/07500cc5e8d054ad0fc9055d7680583e14539f7f)]:
  - @stlite/common@0.90.3
  - @stlite/sharing-common@0.90.3

## 0.90.5

### Patch Changes

- [#1991](https://github.com/whitphx/stlite/pull/1991) [`f24c351`](https://github.com/whitphx/stlite/commit/f24c351146002a036e32ca4e56e395a6ee472fb9) Thanks [@whitphx](https://github.com/whitphx)! - Update web-vitals to 5.2.0 and replace the removed `onFID` metric with `onINP`.

## 0.90.4

### Patch Changes

- [#1973](https://github.com/whitphx/stlite/pull/1973) [`c69cf7b`](https://github.com/whitphx/stlite/commit/c69cf7bea70c56ca53ce7b199f27ab5ec2aeb2d7) Thanks [@whitphx](https://github.com/whitphx)! - Trigger a new release because the previous release failed due to a bug addressed by [#1972](https://github.com/whitphx/stlite/issues/1972). The release contains "52568e5 Thanks @whitphx! - Update Streamlit to 1.54.0" and "[#1967](https://github.com/whitphx/stlite/issues/1967) 9d0d501 Thanks @whitphx! - Update Streamlit to 1.55.0"

- Updated dependencies [[`c69cf7b`](https://github.com/whitphx/stlite/commit/c69cf7bea70c56ca53ce7b199f27ab5ec2aeb2d7)]:
  - @stlite/sharing-common@0.90.2
  - @stlite/common@0.90.2

## 0.90.3

### Patch Changes

- [#1769](https://github.com/whitphx/stlite/pull/1769) [`c9f0eee`](https://github.com/whitphx/stlite/commit/c9f0eeea3f965d19ec1d68a450f2afbab2df1d8b) Thanks [@whitphx](https://github.com/whitphx)! - Run package installation first then update files when files are uploaded

## 0.90.2

### Patch Changes

- [#1752](https://github.com/whitphx/stlite/pull/1752) [`f07059d`](https://github.com/whitphx/stlite/commit/f07059db49235342bf8ded8dc85b45f948d2f58c) Thanks [@whitphx](https://github.com/whitphx)! - Fix tsconfig.json and some imports

- [#1751](https://github.com/whitphx/stlite/pull/1751) [`92812c8`](https://github.com/whitphx/stlite/commit/92812c899c46d4e1b253939262a4d31dc75f3805) Thanks [@whitphx](https://github.com/whitphx)! - Internal exports for development

- [#1751](https://github.com/whitphx/stlite/pull/1751) [`92812c8`](https://github.com/whitphx/stlite/commit/92812c899c46d4e1b253939262a4d31dc75f3805) Thanks [@whitphx](https://github.com/whitphx)! - Make the sample app setup script ESM

- Updated dependencies [[`92812c8`](https://github.com/whitphx/stlite/commit/92812c899c46d4e1b253939262a4d31dc75f3805)]:
  - @stlite/sharing-common@0.90.1
  - @stlite/common@0.90.1

## 0.90.1

### Patch Changes

- [#1726](https://github.com/whitphx/stlite/pull/1726) [`4829dd9`](https://github.com/whitphx/stlite/commit/4829dd930f61f9b01f9c0e5f38dc0294e26d62d6) Thanks [@yarikoptic](https://github.com/yarikoptic)! - Fix typo

- [#1728](https://github.com/whitphx/stlite/pull/1728) [`ff078de`](https://github.com/whitphx/stlite/commit/ff078de0df5741fc3027143ed50ba5581878ce4e) Thanks [@whitphx](https://github.com/whitphx)! - Introduce cSpell and fix typo
