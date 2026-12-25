# @stlite/sharing

## 0.105.0

### Minor Changes

- [#2208](https://github.com/whitphx/stlite/pull/2208) [`3b4637a`](https://github.com/whitphx/stlite/commit/3b4637ad63c0da6978e48b99e741f5e92f3d383b) Thanks [@whitphx](https://github.com/whitphx)! - Upgrade the browser runtime from Pyodide 314.0.3 to 314.0.8. Python stays at 3.14 and pandas at 3.0.2, while NumPy moves to 2.4.6, lxml to 6.1.3, and scikit-image to 0.26.0. It picks up upstream fixes for `contextvars` and stack switching, and stack switching now works in Safari on iOS (18.6 or later).
  
  Pyodide no longer bundles PyMuPDF, apsw, awkward-cpp, and python-flint. The last three install from PyPI instead, but PyMuPDF has no compatible wheel there, so `pymupdf` in `requirements.txt` now fails to install. Apps that need it can list the wheel from the previous release by URL: `https://cdn.jsdelivr.net/pyodide/v314.0.3/full/pymupdf-1.27.2.2-cp314-abi3-pyemscripten_2026_0_wasm32.whl`.
  
  With `moduleAutoLoad` enabled, importing any of these four packages no longer installs it automatically, so list it in `requirements.txt`.
  
  `@stlite/cloudflare` stays on Pyodide 0.29.x and is not affected by these package changes.

### Patch Changes

- Updated dependencies [[`3b4637a`](https://github.com/whitphx/stlite/commit/3b4637ad63c0da6978e48b99e741f5e92f3d383b)]:
  - @stlite/react@1.15.0

## 0.104.0

### Minor Changes

- [#2204](https://github.com/whitphx/stlite/pull/2204) [`6734196`](https://github.com/whitphx/stlite/commit/6734196916dab9e8d87340eefaebba5f9f7c9333) Thanks [@whitphx](https://github.com/whitphx)! - Rebase the Streamlit fork onto 1.69.0, picking up everything upstream shipped across 1.66 through 1.69, such as `st.card` and `st.grid`.
  
  Streamlit changed its default light and dark themes, so apps that don't set their own theme colors look slightly different. For example, inline code now uses the body text color instead of green. Set `theme.codeTextColor` and the other `theme.*` options to choose your own colors.
  
  Streamlit config options set through `STREAMLIT_*` environment variables, such as `STREAMLIT_THEME_BASE`, now take effect, except in `@stlite/cloudflare`. They were ignored before, so an app that already sets one may look or behave differently.
  
  Shared frontend dependencies in `packages/*` follow upstream: `protobufjs` ^8.8.1, `react-helmet-async` ^3.2.0, `re-resizable` ^6.11.3, `vite` ^8.4.2, `vitest` ^5.1.2, `vite-plugin-dts` ^5.1.2, `oxfmt` ^0.82.0, `oxlint` ^1.97.0. `@stlite/react` stays on Vite 7.

### Patch Changes

- Updated dependencies [[`6734196`](https://github.com/whitphx/stlite/commit/6734196916dab9e8d87340eefaebba5f9f7c9333)]:
  - @stlite/react@1.14.0

## 0.103.0

### Minor Changes

- [#2191](https://github.com/whitphx/stlite/pull/2191) [`6d6a486`](https://github.com/whitphx/stlite/commit/6d6a48668d633512e64332afe16eccc3df625ce5) Thanks [@whitphx](https://github.com/whitphx)! - Support `theme.fontFaces` and other array/table-valued options in `streamlitConfig`, e.g. `"theme.fontFaces": [{ family: "Inter", url: "app/static/Inter.woff2", weight: 500 }]`, which used to be rejected as an invalid config. Font files referred to as `app/static/...` (with `server.enableStaticServing`) are now loaded from the app's `static` directory as with `streamlit run`.

### Patch Changes

- [#2194](https://github.com/whitphx/stlite/pull/2194) [`f2ddc85`](https://github.com/whitphx/stlite/commit/f2ddc851677a91fa58aa4f4c494eaef1ada98869) Thanks [@whitphx](https://github.com/whitphx)! - Keep the fragment of `theme.fontFaces` URLs served from `app/static/`, so faces in a font collection can be selected, e.g. `url = "app/static/collection.ttc#Bold"`. The fragment was dropped when the font file was loaded from the kernel.

- [#2194](https://github.com/whitphx/stlite/pull/2194) [`f2ddc85`](https://github.com/whitphx/stlite/commit/f2ddc851677a91fa58aa4f4c494eaef1ada98869) Thanks [@whitphx](https://github.com/whitphx)! - Stop Markdown images, videos and audio served from `./app/static/` from first requesting their URL from the hosting web server, which answered 404, before loading from the kernel. They now get no `src` until the kernel has loaded the file.

- [#2193](https://github.com/whitphx/stlite/pull/2193) [`35c2e6a`](https://github.com/whitphx/stlite/commit/35c2e6a8cf1deb127c77dc04a3bb59e5676b8373) Thanks [@whitphx](https://github.com/whitphx)! - Show Polars DataFrames in `st.dataframe`, `st.table`, `st.write`, charts and widgets after they have been filtered or sorted. The Polars build bundled with Pyodide crashed with `PanicException: capacity overflow` when converting such DataFrames with string columns, so Streamlit now falls back to exporting them through the Arrow PyCapsule interface. The fallback also covers lazily loaded `st.dataframe` views and Categorical/Enum columns. Calling `df.to_pandas()` or `df.to_arrow()` in your own code can still hit the crash; use `pyarrow.table(df)` instead. Neither the fallback nor this workaround is available on `@stlite/cloudflare`, whose pyarrow stand-in does not provide `pyarrow.table`.
- Updated dependencies [[`f2ddc85`](https://github.com/whitphx/stlite/commit/f2ddc851677a91fa58aa4f4c494eaef1ada98869), [`f2ddc85`](https://github.com/whitphx/stlite/commit/f2ddc851677a91fa58aa4f4c494eaef1ada98869), [`35c2e6a`](https://github.com/whitphx/stlite/commit/35c2e6a8cf1deb127c77dc04a3bb59e5676b8373), [`6d6a486`](https://github.com/whitphx/stlite/commit/6d6a48668d633512e64332afe16eccc3df625ce5)]:
  - @stlite/react@1.13.0

## 0.102.0

### Minor Changes

- [#2189](https://github.com/whitphx/stlite/pull/2189) [`dee307c`](https://github.com/whitphx/stlite/commit/dee307cb6018a9f33e1216700f4679170d86e158) Thanks [@whitphx](https://github.com/whitphx)! - Support Streamlit's static file serving. With `server.enableStaticServing` on, files in the `static/` folder next to the main script now load from `./app/static/<path>` URLs in Markdown images, videos and audio (e.g. `st.markdown("![logo](./app/static/logo.png)")`) and from `/app/static/<path>` passed to `st.image`, `st.audio`, `st.video` and `st.logo`.

### Patch Changes

- [#2188](https://github.com/whitphx/stlite/pull/2188) [`bcaec8e`](https://github.com/whitphx/stlite/commit/bcaec8ed93212b8870189d8c13d0c439e20e9b6e) Thanks [@whitphx](https://github.com/whitphx)! - Fix the app crashing before it renders when a theme font is given with a stylesheet URL, e.g. `"theme.font": "Inter:https://fonts.googleapis.com/css2?family=Inter"`. The font stylesheet is now loaded as with `streamlit run`.
- Updated dependencies [[`dee307c`](https://github.com/whitphx/stlite/commit/dee307cb6018a9f33e1216700f4679170d86e158), [`bcaec8e`](https://github.com/whitphx/stlite/commit/bcaec8ed93212b8870189d8c13d0c439e20e9b6e)]:
  - @stlite/react@1.12.0

## 0.101.3

### Patch Changes

- [#2180](https://github.com/whitphx/stlite/pull/2180) [`fe2dfbd`](https://github.com/whitphx/stlite/commit/fe2dfbd9a19040b8c2e5ade7a05cdc5cb6e91e5e) Thanks [@whitphx](https://github.com/whitphx)! - Let Custom Components v2 (`st.components.v2.component`) run in Stlite. Creating or mounting one failed with `AttributeError: type object 'Runtime' has no attribute 'exists'`, and so did third-party code that calls `Runtime.instance()` or `Runtime.exists()`.
- Updated dependencies [[`fe2dfbd`](https://github.com/whitphx/stlite/commit/fe2dfbd9a19040b8c2e5ade7a05cdc5cb6e91e5e)]:
  - @stlite/react@1.11.3

## 0.101.2

### Patch Changes

- [#2170](https://github.com/whitphx/stlite/pull/2170) [`8a33e48`](https://github.com/whitphx/stlite/commit/8a33e481cd02e10d3cf1870624de065c7bf391f4) Thanks [@whitphx](https://github.com/whitphx)! - Stop re-running Babel over already-built code when bundling: `@stlite/react`'s prebuilt bundle in `@stlite/browser`, `@stlite/desktop` and `@stlite/sharing`, and the generated protobuf bindings and built `@streamlit/*` libraries in `@stlite/react`. The bundled code behaves the same; it differs only in formatting, and its sourcemaps still lead to the original sources, with slightly coarser mappings.
- Updated dependencies [[`8a33e48`](https://github.com/whitphx/stlite/commit/8a33e481cd02e10d3cf1870624de065c7bf391f4)]:
  - @stlite/react@1.11.2

## 0.101.1

### Patch Changes

- [#2154](https://github.com/whitphx/stlite/pull/2154) [`4ae6c39`](https://github.com/whitphx/stlite/commit/4ae6c39408837cdc50c3063acf256d30b6f7f796) Thanks [@whitphx](https://github.com/whitphx)! - Fix inputs, buttons and other elements rendering with the app's base font size and margins instead of their own, since the app root's reset styles overrode the widgets' styles.

- [#2157](https://github.com/whitphx/stlite/pull/2157) [`8fdce38`](https://github.com/whitphx/stlite/commit/8fdce3890e406758eef0e602890d92ddb838b164) Thanks [@whitphx](https://github.com/whitphx)! - Fix two separately bundled Stlite apps mounted on the same page around the same time getting the same internal style id.
- Updated dependencies [[`4ae6c39`](https://github.com/whitphx/stlite/commit/4ae6c39408837cdc50c3063acf256d30b6f7f796), [`8fdce38`](https://github.com/whitphx/stlite/commit/8fdce3890e406758eef0e602890d92ddb838b164)]:
  - @stlite/react@1.11.1

## 0.101.0

### Minor Changes

- [#2094](https://github.com/whitphx/stlite/pull/2094) [`376466f`](https://github.com/whitphx/stlite/commit/376466f3e50d24b53954c7857ad9e7f55ce9b0f2) Thanks [@whitphx](https://github.com/whitphx)! - Serialize dataframes through pyarrow and Arrow IPC, as Streamlit does. Pyodide 314 bundles pyarrow, so the Parquet workaround Stlite used instead (fastparquet in Python, parquet-wasm in the frontend) is gone, and the Streamlit fork no longer patches anything Arrow-related.
  
  `st.dataframe`, `st.data_editor`, `st.table` and Arrow-backed charts now handle column types exactly as Streamlit does: interval and period columns, date and time objects, set and tuple values, and non-string column names keep their types instead of being converted to strings as the Parquet path did. Large dataframes are delivered lazily as in Streamlit (above 150,000 rows, or with `lazy=True`), which Stlite previously disabled. The frontend no longer loads the 5.5 MB parquet-wasm module; the Python runtime installs pyarrow (about 10 MB to download) instead. Booting an app no longer imports pandas, and pyarrow with it, unless the app itself does.
  
  `@stlite/cloudflare` no longer supports elements that send data through Arrow: `st.dataframe`, `st.data_editor`, `st.table`, `st.write` with a dataframe, and charts such as `st.line_chart` and `st.altair_chart`. pyarrow exceeds the Cloudflare Workers script size and memory limits, so the Worker installs a stub in its place that makes these elements raise an error explaining this. Every other element works as before, and the hello sample drops its Plotting demo and shows the DataFrame demo's table as text.

- [#2094](https://github.com/whitphx/stlite/pull/2094) [`376466f`](https://github.com/whitphx/stlite/commit/376466f3e50d24b53954c7857ad9e7f55ce9b0f2) Thanks [@whitphx](https://github.com/whitphx)! - Upgrade the browser runtime from Pyodide 0.29.3 to 314.0.3, which moves apps from Python 3.13 to Python 3.14 and brings pandas 3, NumPy 2.4, protobuf 7, matplotlib 3.10, and Pillow 12. It also picks up the upstream fix for the JSPI-related crash that multipage apps hit after many Python async calls ([#1493](https://github.com/whitphx/stlite/issues/1493)).
  
  Packages you pin in `requirements.txt` must have wheels for the new interpreter, and code relying on pandas 2 behavior may need updating.
  
  Pyodide 314 no longer loads in classic web workers, so `@stlite/browser` now runs Python in a module worker in production builds too, as the other packages already did. Browsers without module worker support (such as Firefox before 114) can no longer run it. A `workerType: "classic"` passed to `@stlite/react`'s `createKernel()` no longer works.
  
  `@stlite/cloudflare` stays on Pyodide's 0.29.x line (0.29.3 → 0.29.4), since the wheels it vendors have to match the Python that Cloudflare's Worker runtime executes — 3.13 on the stable `python_workers` flag. To let the two lines move independently, `@stlite/app-packager`'s vendoring entry points take an optional `pyodideModule`, and `@stlite/cloudflare` passes its own.

### Patch Changes

- Updated dependencies [[`376466f`](https://github.com/whitphx/stlite/commit/376466f3e50d24b53954c7857ad9e7f55ce9b0f2), [`376466f`](https://github.com/whitphx/stlite/commit/376466f3e50d24b53954c7857ad9e7f55ce9b0f2)]:
  - @stlite/react@1.11.0

## 0.100.0

### Minor Changes

- [#2138](https://github.com/whitphx/stlite/pull/2138) [`bfc7b1d`](https://github.com/whitphx/stlite/commit/bfc7b1dfe8ded9df23398723daeca4d41ff6e537) Thanks [@whitphx](https://github.com/whitphx)! - The bundled Streamlit wheel no longer includes `streamlit.testing` (`AppTest`), the `streamlit hello` demo package (`streamlit.hello`), or Streamlit's agent skill files, which makes the wheel each app downloads at startup about 240 KB smaller (about 630 KB unpacked). Apps that import `streamlit.testing` or `streamlit.hello` now fail with `ModuleNotFoundError`.

- [#2135](https://github.com/whitphx/stlite/pull/2135) [`aa4d57c`](https://github.com/whitphx/stlite/commit/aa4d57cd72f92ca5540cf5dbfffe2e9c135e55bc) Thanks [@whitphx](https://github.com/whitphx)! - Rebase the Streamlit fork onto 1.65.0, picking up everything upstream shipped across 1.63 through 1.65.
  
  Streamlit 1.65 gives each session its own asyncio event loop. On Pyodide, creating that loop takes over the worker's running loop, so stlite reuses the worker's loop instead.
  
  Streamlit removed `add_rows()`. Keep the data yourself and redraw the chart into an `st.empty()` placeholder instead, as [Streamlit's own plotting demo](https://github.com/streamlit/streamlit/blob/1.65.0/lib/streamlit/hello/plotting_demo.py) does.
  
  Streamlit removed the `mapbox.token` config option. Provide a Mapbox token through the `MAPBOX_API_KEY` environment variable or PyDeck's `api_keys` instead.
  
  Shared frontend dependencies in `packages/*` follow upstream: `protobufjs` ^8.8.0, `vite-plugin-dts` ^5.1.1, `oxfmt` ^0.70.0, `oxlint` ^1.85.0. `vite` and `vitest` stay on their current releases until the newer ones clear the Yarn age gate.

### Patch Changes

- Updated dependencies [[`bfc7b1d`](https://github.com/whitphx/stlite/commit/bfc7b1dfe8ded9df23398723daeca4d41ff6e537), [`aa4d57c`](https://github.com/whitphx/stlite/commit/aa4d57cd72f92ca5540cf5dbfffe2e9c135e55bc)]:
  - @stlite/react@1.10.0

## 0.99.0

### Minor Changes

- [#2129](https://github.com/whitphx/stlite/pull/2129) [`d8e866a`](https://github.com/whitphx/stlite/commit/d8e866a578ec251dda4ccc7a87b66e974c4885dd) Thanks [@whitphx](https://github.com/whitphx)! - Run Streamlit commands from a JS-invoked Python callback without any setup: a callback wrapped with `pyodide.ffi.create_proxy` or `create_once_callable`, sync or `async def`, now draws into the session of the script that created it, and so does any `asyncio` task the script starts.
  
  Until now such a callback worked only after an `add_script_run_ctx` call, spelled differently inside an `async def` callback, because stlite keyed the `ScriptRunContext` off the running task or thread. The Streamlit fork now keeps the `ScriptRunContext` in a `contextvars` variable, so tasks inherit it, and stlite wraps `create_proxy` and `create_once_callable` to run each callback inside the context captured when the proxy was created. An `add_script_run_ctx` call made inside the callback keeps working, but one made at script level no longer reaches a callable that Pyodide converts to a JS function on its own, so wrap such a callable with `create_proxy` instead. Passing a thread other than the current one now raises `TypeError`, since stlite runs Python on a single thread.

### Patch Changes

- Updated dependencies [[`d8e866a`](https://github.com/whitphx/stlite/commit/d8e866a578ec251dda4ccc7a87b66e974c4885dd)]:
  - @stlite/react@1.9.0

## 0.98.2

### Patch Changes

- [#2125](https://github.com/whitphx/stlite/pull/2125) [`762f6ab`](https://github.com/whitphx/stlite/commit/762f6ab2a136e70d615e76a3b9f5fad2726bed0f) Thanks [@whitphx](https://github.com/whitphx)! - Let Streamlit commands run from a Python callback that JS invokes outside any asyncio task, such as a `pyodide.ffi.create_proxy` callback fired by `setTimeout` or a JS library's progress callback.
  
  Stlite keys the `ScriptRunContext` off the running asyncio task, and such a callback has none, so every `st.*` call from it failed with `AttributeError: 'NoneType' object has no attribute 'get_name'`. The context now falls back to the thread object when no task is running, so the recipe Streamlit documents for worker threads, `add_script_run_ctx(threading.current_thread(), ctx)`, works from such a callback too, whether the callback attaches the context itself or the script attached it beforehand. An `async def` callback runs as its own task and has to call `add_script_run_ctx(ctx=ctx)` inside itself.
- Updated dependencies [[`762f6ab`](https://github.com/whitphx/stlite/commit/762f6ab2a136e70d615e76a3b9f5fad2726bed0f)]:
  - @stlite/react@1.8.2

## 0.98.1

### Patch Changes

- [#2124](https://github.com/whitphx/stlite/pull/2124) [`e805cae`](https://github.com/whitphx/stlite/commit/e805cae984bb372414bc3938c5109bf6a8aef840) Thanks [@whitphx](https://github.com/whitphx)! - Wait for `parquet-wasm` to finish instantiating before parsing a dataframe.
  
  Stlite parses Arrow payloads through `parquet-wasm`, whose reader throws until its WebAssembly module is instantiated. The initializer was started but never awaited, so an app that rendered a dataframe or an Arrow-backed chart before the 5.5 MB module finished loading took the page down with `Cannot read properties of undefined (reading '__wbindgen_add_to_stack_pointer')`. Bundling the Python runtime into the Cloudflare Worker script made that the common case rather than a rare one, because the app now boots without waiting on a runtime download first.
- Updated dependencies [[`e805cae`](https://github.com/whitphx/stlite/commit/e805cae984bb372414bc3938c5109bf6a8aef840)]:
  - @stlite/react@1.8.1

## 0.98.0

### Minor Changes

- [#2110](https://github.com/whitphx/stlite/pull/2110) [`e56275c`](https://github.com/whitphx/stlite/commit/e56275c7ef594260b944403d9a5f6e2fea275b46) Thanks [@whitphx](https://github.com/whitphx)! - Rebase the Streamlit fork onto 1.62.0, picking up everything upstream shipped across 1.58 through 1.62.
  
  Streamlit removed Base Web (`baseui` and `styletron-*`) from its frontend over those releases, so `@stlite/react` no longer mounts the `StyletronProvider` and `BaseProvider` wrappers. The `BaseProvider` also restated the app's text styles on Base Web's portal host, which stlite needs because it scopes those styles to the `stlite-root` element rather than to `body`; overlays now portal through Streamlit's own `PortalProvider`, so those styles move onto the hosts it marks with `data-st-overlay-root`.
  
  Streamlit's new lazy dataframe delivery stays off under stlite. It slices a `pyarrow.Table` per chunk, and pyarrow has no Pyodide build, so `st.dataframe` keeps rendering through the existing eager Parquet path at every size. Passing `lazy=True` explicitly now raises a `StreamlitAPIException` instead of failing inside the pyarrow stub.
  
  Two other new upstream features start OS threads, which Pyodide refuses. `@st.fragment(parallel=True)` now runs its fragment inline, and `st.skeleton()` used as a context manager schedules its delayed reveal on an asyncio task, matching what `st.spinner` already does.
  
  Shared frontend dependencies in `packages/*` follow upstream: `typescript` ^6.0.3, `vite` ^8.2.1, `vitest` ^4.1.10, `vite-plugin-dts` ^5.0.3, `protobufjs` ^8.7.2. `@stlite/react` keeps its documented `vite` ^7.1.5 pin.

### Patch Changes

- Updated dependencies [[`e56275c`](https://github.com/whitphx/stlite/commit/e56275c7ef594260b944403d9a5f6e2fea275b46)]:
  - @stlite/react@1.8.0

## 0.97.0

### Minor Changes

- [#2046](https://github.com/whitphx/stlite/pull/2046) [`992dda0`](https://github.com/whitphx/stlite/commit/992dda0c6a8db5625ea62e90216824c35b25b032) Thanks [@whitphx](https://github.com/whitphx)! - Rebase Streamlit fork onto 1.57.0.

  Internally, the kernel switches from the hand-rolled `stlite_lib.server.Server` HTTP/WS dispatcher to calling upstream Streamlit's Starlette ASGI app directly via a new ASGI bridge (`stlite_lib.asgi_app` on the Python side, `packages/kernel/src/asgi-bridge.ts` on the JS side). User-visible API surface is unchanged.

  To make upstream's Starlette routes work in Pyodide's single-threaded WASM environment, `stlite_lib.anyio_patch` replaces `anyio`'s `run_sync_in_worker_thread` with an inline implementation at package import. This keeps Custom Components, app-static file serving, and other anyio-backed I/O working without spawning worker threads.

### Patch Changes

- Updated dependencies [[`992dda0`](https://github.com/whitphx/stlite/commit/992dda0c6a8db5625ea62e90216824c35b25b032)]:
  - @stlite/react@1.7.0

## 0.96.3

### Patch Changes

- Updated dependencies [[`0e9ee30`](https://github.com/whitphx/stlite/commit/0e9ee30bc6214830eec88d8f61ffa01f235c604c), [`bbc1c86`](https://github.com/whitphx/stlite/commit/bbc1c863f632449e131affc5a9ab16e703b82315)]:
  - @stlite/sharing-common@0.91.0
  - @stlite/react@1.6.3

## 0.96.2

### Patch Changes

- [#1999](https://github.com/whitphx/stlite/pull/1999) [`07500cc`](https://github.com/whitphx/stlite/commit/07500cc5e8d054ad0fc9055d7680583e14539f7f) Thanks [@whitphx](https://github.com/whitphx)! - Replace ESLint and Prettier with Oxc (oxlint + oxfmt) for linting and formatting. Dev tooling only — no runtime or API change.

- Updated dependencies [[`07500cc`](https://github.com/whitphx/stlite/commit/07500cc5e8d054ad0fc9055d7680583e14539f7f)]:
  - @stlite/react@1.6.2
  - @stlite/sharing-common@0.90.3

## 0.96.1

### Patch Changes

- [#1991](https://github.com/whitphx/stlite/pull/1991) [`f24c351`](https://github.com/whitphx/stlite/commit/f24c351146002a036e32ca4e56e395a6ee472fb9) Thanks [@whitphx](https://github.com/whitphx)! - Update web-vitals to 5.2.0 and replace the removed `onFID` metric with `onINP`.

## 0.96.0

### Minor Changes

- [#1971](https://github.com/whitphx/stlite/pull/1971) [`1f91a44`](https://github.com/whitphx/stlite/commit/1f91a44d6a89c3f38743ce7f34b9027d05cfab65) Thanks [@whitphx](https://github.com/whitphx)! - Rebase Streamlit fork onto 1.56.0.

### Patch Changes

- Updated dependencies [[`1f91a44`](https://github.com/whitphx/stlite/commit/1f91a44d6a89c3f38743ce7f34b9027d05cfab65)]:
  - @stlite/react@1.6.0

## 0.95.1

### Patch Changes

- [#1973](https://github.com/whitphx/stlite/pull/1973) [`c69cf7b`](https://github.com/whitphx/stlite/commit/c69cf7bea70c56ca53ce7b199f27ab5ec2aeb2d7) Thanks [@whitphx](https://github.com/whitphx)! - Trigger a new release because the previous release failed due to a bug addressed by [#1972](https://github.com/whitphx/stlite/issues/1972). The release contains "52568e5 Thanks @whitphx! - Update Streamlit to 1.54.0" and "[#1967](https://github.com/whitphx/stlite/issues/1967) 9d0d501 Thanks @whitphx! - Update Streamlit to 1.55.0"

- Updated dependencies [[`c69cf7b`](https://github.com/whitphx/stlite/commit/c69cf7bea70c56ca53ce7b199f27ab5ec2aeb2d7)]:
  - @stlite/sharing-common@0.90.2
  - @stlite/react@1.5.1

## 0.95.0

### Minor Changes

- [`cdeb54a`](https://github.com/whitphx/stlite/commit/cdeb54a521b80fe39cbf0538dfd4f12c4a7e9859) Thanks [@whitphx](https://github.com/whitphx)! - Update Streamlit to 1.52.2 (https://github.com/whitphx/stlite/pull/1919)

### Patch Changes

- Updated dependencies [[`cdeb54a`](https://github.com/whitphx/stlite/commit/cdeb54a521b80fe39cbf0538dfd4f12c4a7e9859)]:
  - @stlite/react@1.3.0

## 0.94.0

### Minor Changes

- [#1893](https://github.com/whitphx/stlite/pull/1893) [`6991477`](https://github.com/whitphx/stlite/commit/6991477416911a49044fbbe266ac338fecfd5b40) Thanks [@whitphx](https://github.com/whitphx)! - Update Pyodide to 0.29.3

### Patch Changes

- Updated dependencies [[`a3aa0fb`](https://github.com/whitphx/stlite/commit/a3aa0fb70ec631aba6e7f73dec74b10236518da5), [`6991477`](https://github.com/whitphx/stlite/commit/6991477416911a49044fbbe266ac338fecfd5b40)]:
  - @stlite/react@1.2.0

## 0.93.0

### Minor Changes

- [#1871](https://github.com/whitphx/stlite/pull/1871) [`aef1b94`](https://github.com/whitphx/stlite/commit/aef1b94a97229e11a80836454afcd4ab2334a23f) Thanks [@whitphx](https://github.com/whitphx)! - Update Streamlit to 1.51.0

### Patch Changes

- Updated dependencies [[`aef1b94`](https://github.com/whitphx/stlite/commit/aef1b94a97229e11a80836454afcd4ab2334a23f)]:
  - @stlite/react@1.1.0

## 0.92.2

### Patch Changes

- Updated dependencies [[`813b89e`](https://github.com/whitphx/stlite/commit/813b89e12eaf11e6522aedd75b57ba7bfb2a8bb4)]:
  - @stlite/react@1.0.0

## 0.92.1

### Patch Changes

- Updated dependencies [[`8ff48cf`](https://github.com/whitphx/stlite/commit/8ff48cf899099f67267a5f3ada328240b28e5127), [`3436a4c`](https://github.com/whitphx/stlite/commit/3436a4ceee1c20ae06534693a0be2b3bc464f13d)]:
  - @stlite/react@0.3.0

## 0.92.0

### Minor Changes

- [#1807](https://github.com/whitphx/stlite/pull/1807) [`6f8ed99`](https://github.com/whitphx/stlite/commit/6f8ed99e53191319d6911d67876e5de8178311d6) Thanks [@whitphx](https://github.com/whitphx)! - Fix style structure to provide an option to encapsulate the style in each mounted app

### Patch Changes

- Updated dependencies [[`381d7d3`](https://github.com/whitphx/stlite/commit/381d7d30e0b12edba6852e47eb94f3e826b1cdb3), [`6f8ed99`](https://github.com/whitphx/stlite/commit/6f8ed99e53191319d6911d67876e5de8178311d6)]:
  - @stlite/react@0.2.0

## 0.91.2

### Patch Changes

- [`2722b06`](https://github.com/whitphx/stlite/commit/2722b06dbf7b1c262ddc1bf14f0ae1d74ca11556) Thanks [@whitphx](https://github.com/whitphx)! - Trigger release for https://github.com/whitphx/stlite/pull/1808 (Fix the race condition at the server initialization in SharedWorker mode) and https://github.com/whitphx/stlite/pull/1810 (Hook the task switch to reset the per-app CWD and home dir)

- Updated dependencies [[`2722b06`](https://github.com/whitphx/stlite/commit/2722b06dbf7b1c262ddc1bf14f0ae1d74ca11556)]:
  - @stlite/react@0.1.1

## 0.91.1

### Patch Changes

- [#1754](https://github.com/whitphx/stlite/pull/1754) [`5782557`](https://github.com/whitphx/stlite/commit/5782557ada0f661aadd64ffb7071ec0f148665da) Thanks [@whitphx](https://github.com/whitphx)! - Internal package structure update

- Updated dependencies []:
  - @stlite/react@0.1.0

## 0.91.0

### Minor Changes

- [#1696](https://github.com/whitphx/stlite/pull/1696) [`7d71211`](https://github.com/whitphx/stlite/commit/7d71211b376e58609e272db288663bf522830457) Thanks [@whitphx](https://github.com/whitphx)! - Use @stlite/react as the foundation instead of depending on @stlite/kernel directly

### Patch Changes

- Updated dependencies [[`7d71211`](https://github.com/whitphx/stlite/commit/7d71211b376e58609e272db288663bf522830457)]:
  - @stlite/react@0.1.0

## 0.90.4

### Patch Changes

- [#1716](https://github.com/whitphx/stlite/pull/1716) [`ee73e8c`](https://github.com/whitphx/stlite/commit/ee73e8c82d16602b3b72a1ec5d86c356b37b66b9) Thanks [@whitphx](https://github.com/whitphx)! - Update protoc to 26.1

- [#1715](https://github.com/whitphx/stlite/pull/1715) [`6dc03af`](https://github.com/whitphx/stlite/commit/6dc03af5f84964b1adf3ad4112287fe3f9c3c17e) Thanks [@whitphx](https://github.com/whitphx)! - Move ConnectionManager to @stlite/kernel to avoid circular dependency between @stlite/kernel and @streamlit/connection

- Updated dependencies [[`ee73e8c`](https://github.com/whitphx/stlite/commit/ee73e8c82d16602b3b72a1ec5d86c356b37b66b9), [`6dc03af`](https://github.com/whitphx/stlite/commit/6dc03af5f84964b1adf3ad4112287fe3f9c3c17e)]:
  - @stlite/kernel@0.92.1

## 0.90.3

### Patch Changes

- [#1711](https://github.com/whitphx/stlite/pull/1711) [`a97285c`](https://github.com/whitphx/stlite/commit/a97285c82f718d6849965cfcd348f87d7fe8f835) Thanks [@whitphx](https://github.com/whitphx)! - Fix toast callback mechanism

- [#1712](https://github.com/whitphx/stlite/pull/1712) [`306c18c`](https://github.com/whitphx/stlite/commit/306c18cb81d500375c31c6e7ff62ab135ca446ff) Thanks [@whitphx](https://github.com/whitphx)! - Use event-listener-based toasts

- Updated dependencies [[`a97285c`](https://github.com/whitphx/stlite/commit/a97285c82f718d6849965cfcd348f87d7fe8f835), [`306c18c`](https://github.com/whitphx/stlite/commit/306c18cb81d500375c31c6e7ff62ab135ca446ff), [`a97285c`](https://github.com/whitphx/stlite/commit/a97285c82f718d6849965cfcd348f87d7fe8f835), [`306c18c`](https://github.com/whitphx/stlite/commit/306c18cb81d500375c31c6e7ff62ab135ca446ff), [`d1a53e5`](https://github.com/whitphx/stlite/commit/d1a53e53496514c3e441507038d7634da9c620b6)]:
  - @stlite/common-react@0.91.0
  - @stlite/kernel@0.92.0
  - @streamlit/app@1.50.1

## 0.90.2

### Patch Changes

- Updated dependencies [[`ed1a48b`](https://github.com/whitphx/stlite/commit/ed1a48bccfd51dbae1c643baccfa5b7932c25f86)]:
  - @stlite/kernel@0.91.0
  - @stlite/common-react@0.90.2
  - @streamlit/app@1.50.1

## 0.90.1

### Patch Changes

- [#1630](https://github.com/whitphx/stlite/pull/1630) [`ef83ced`](https://github.com/whitphx/stlite/commit/ef83ced9f3543587007a02be377a8920f919ec00) Thanks [@whitphx](https://github.com/whitphx)! - Introduce Changesets for publishing workflow
