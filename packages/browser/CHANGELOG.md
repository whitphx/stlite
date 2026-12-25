# @stlite/browser

## 1.16.0

### Minor Changes

- [#2208](https://github.com/whitphx/stlite/pull/2208) [`3b4637a`](https://github.com/whitphx/stlite/commit/3b4637ad63c0da6978e48b99e741f5e92f3d383b) Thanks [@whitphx](https://github.com/whitphx)! - Upgrade the browser runtime from Pyodide 314.0.3 to 314.0.8. Python stays at 3.14 and pandas at 3.0.2, while NumPy moves to 2.4.6, lxml to 6.1.3, and scikit-image to 0.26.0. It picks up upstream fixes for `contextvars` and stack switching, and stack switching now works in Safari on iOS (18.6 or later).
  
  Pyodide no longer bundles PyMuPDF, apsw, awkward-cpp, and python-flint. The last three install from PyPI instead, but PyMuPDF has no compatible wheel there, so `pymupdf` in `requirements.txt` now fails to install. Apps that need it can list the wheel from the previous release by URL: `https://cdn.jsdelivr.net/pyodide/v314.0.3/full/pymupdf-1.27.2.2-cp314-abi3-pyemscripten_2026_0_wasm32.whl`.
  
  With `moduleAutoLoad` enabled, importing any of these four packages no longer installs it automatically, so list it in `requirements.txt`.
  
  `@stlite/cloudflare` stays on Pyodide 0.29.x and is not affected by these package changes.

## 1.15.0

### Minor Changes

- [#2204](https://github.com/whitphx/stlite/pull/2204) [`6734196`](https://github.com/whitphx/stlite/commit/6734196916dab9e8d87340eefaebba5f9f7c9333) Thanks [@whitphx](https://github.com/whitphx)! - Rebase the Streamlit fork onto 1.69.0, picking up everything upstream shipped across 1.66 through 1.69, such as `st.card` and `st.grid`.
  
  Streamlit changed its default light and dark themes, so apps that don't set their own theme colors look slightly different. For example, inline code now uses the body text color instead of green. Set `theme.codeTextColor` and the other `theme.*` options to choose your own colors.
  
  Streamlit config options set through `STREAMLIT_*` environment variables, such as `STREAMLIT_THEME_BASE`, now take effect, except in `@stlite/cloudflare`. They were ignored before, so an app that already sets one may look or behave differently.
  
  Shared frontend dependencies in `packages/*` follow upstream: `protobufjs` ^8.8.1, `react-helmet-async` ^3.2.0, `re-resizable` ^6.11.3, `vite` ^8.4.2, `vitest` ^5.1.2, `vite-plugin-dts` ^5.1.2, `oxfmt` ^0.82.0, `oxlint` ^1.97.0. `@stlite/react` stays on Vite 7.

## 1.14.0

### Minor Changes

- [#2191](https://github.com/whitphx/stlite/pull/2191) [`6d6a486`](https://github.com/whitphx/stlite/commit/6d6a48668d633512e64332afe16eccc3df625ce5) Thanks [@whitphx](https://github.com/whitphx)! - Support `theme.fontFaces` and other array/table-valued options in `streamlitConfig`, e.g. `"theme.fontFaces": [{ family: "Inter", url: "app/static/Inter.woff2", weight: 500 }]`, which used to be rejected as an invalid config. Font files referred to as `app/static/...` (with `server.enableStaticServing`) are now loaded from the app's `static` directory as with `streamlit run`.

### Patch Changes

- [#2194](https://github.com/whitphx/stlite/pull/2194) [`f2ddc85`](https://github.com/whitphx/stlite/commit/f2ddc851677a91fa58aa4f4c494eaef1ada98869) Thanks [@whitphx](https://github.com/whitphx)! - Keep the fragment of `theme.fontFaces` URLs served from `app/static/`, so faces in a font collection can be selected, e.g. `url = "app/static/collection.ttc#Bold"`. The fragment was dropped when the font file was loaded from the kernel.

- [#2194](https://github.com/whitphx/stlite/pull/2194) [`f2ddc85`](https://github.com/whitphx/stlite/commit/f2ddc851677a91fa58aa4f4c494eaef1ada98869) Thanks [@whitphx](https://github.com/whitphx)! - Stop Markdown images, videos and audio served from `./app/static/` from first requesting their URL from the hosting web server, which answered 404, before loading from the kernel. They now get no `src` until the kernel has loaded the file.

- [#2195](https://github.com/whitphx/stlite/pull/2195) [`db0e286`](https://github.com/whitphx/stlite/commit/db0e2869705d8e2975771a1957f1bfb77d972567) Thanks [@whitphx](https://github.com/whitphx)! - Fully minify the `@stlite/browser` bundle, removing the whitespace and `/* @__PURE__ */` annotations that Vite's library mode kept. This shrinks the published JavaScript by about 22% (about 8% gzipped).

- [#2193](https://github.com/whitphx/stlite/pull/2193) [`35c2e6a`](https://github.com/whitphx/stlite/commit/35c2e6a8cf1deb127c77dc04a3bb59e5676b8373) Thanks [@whitphx](https://github.com/whitphx)! - Show Polars DataFrames in `st.dataframe`, `st.table`, `st.write`, charts and widgets after they have been filtered or sorted. The Polars build bundled with Pyodide crashed with `PanicException: capacity overflow` when converting such DataFrames with string columns, so Streamlit now falls back to exporting them through the Arrow PyCapsule interface. The fallback also covers lazily loaded `st.dataframe` views and Categorical/Enum columns. Calling `df.to_pandas()` or `df.to_arrow()` in your own code can still hit the crash; use `pyarrow.table(df)` instead. Neither the fallback nor this workaround is available on `@stlite/cloudflare`, whose pyarrow stand-in does not provide `pyarrow.table`.

## 1.13.0

### Minor Changes

- [#2189](https://github.com/whitphx/stlite/pull/2189) [`dee307c`](https://github.com/whitphx/stlite/commit/dee307cb6018a9f33e1216700f4679170d86e158) Thanks [@whitphx](https://github.com/whitphx)! - Support Streamlit's static file serving. With `server.enableStaticServing` on, files in the `static/` folder next to the main script now load from `./app/static/<path>` URLs in Markdown images, videos and audio (e.g. `st.markdown("![logo](./app/static/logo.png)")`) and from `/app/static/<path>` passed to `st.image`, `st.audio`, `st.video` and `st.logo`.

### Patch Changes

- [#2188](https://github.com/whitphx/stlite/pull/2188) [`bcaec8e`](https://github.com/whitphx/stlite/commit/bcaec8ed93212b8870189d8c13d0c439e20e9b6e) Thanks [@whitphx](https://github.com/whitphx)! - Fix the app crashing before it renders when a theme font is given with a stylesheet URL, e.g. `"theme.font": "Inter:https://fonts.googleapis.com/css2?family=Inter"`. The font stylesheet is now loaded as with `streamlit run`.

## 1.12.3

### Patch Changes

- [#2180](https://github.com/whitphx/stlite/pull/2180) [`fe2dfbd`](https://github.com/whitphx/stlite/commit/fe2dfbd9a19040b8c2e5ade7a05cdc5cb6e91e5e) Thanks [@whitphx](https://github.com/whitphx)! - Let Custom Components v2 (`st.components.v2.component`) run in Stlite. Creating or mounting one failed with `AttributeError: type object 'Runtime' has no attribute 'exists'`, and so did third-party code that calls `Runtime.instance()` or `Runtime.exists()`.

## 1.12.2

### Patch Changes

- [#2170](https://github.com/whitphx/stlite/pull/2170) [`8a33e48`](https://github.com/whitphx/stlite/commit/8a33e481cd02e10d3cf1870624de065c7bf391f4) Thanks [@whitphx](https://github.com/whitphx)! - Stop re-running Babel over already-built code when bundling: `@stlite/react`'s prebuilt bundle in `@stlite/browser`, `@stlite/desktop` and `@stlite/sharing`, and the generated protobuf bindings and built `@streamlit/*` libraries in `@stlite/react`. The bundled code behaves the same; it differs only in formatting, and its sourcemaps still lead to the original sources, with slightly coarser mappings.

## 1.12.1

### Patch Changes

- [#2154](https://github.com/whitphx/stlite/pull/2154) [`4ae6c39`](https://github.com/whitphx/stlite/commit/4ae6c39408837cdc50c3063acf256d30b6f7f796) Thanks [@whitphx](https://github.com/whitphx)! - Fix inputs, buttons and other elements rendering with the app's base font size and margins instead of their own, since the app root's reset styles overrode the widgets' styles.

- [#2157](https://github.com/whitphx/stlite/pull/2157) [`8fdce38`](https://github.com/whitphx/stlite/commit/8fdce3890e406758eef0e602890d92ddb838b164) Thanks [@whitphx](https://github.com/whitphx)! - Fix two separately bundled Stlite apps mounted on the same page around the same time getting the same internal style id.

## 1.12.0

### Minor Changes

- [#2094](https://github.com/whitphx/stlite/pull/2094) [`376466f`](https://github.com/whitphx/stlite/commit/376466f3e50d24b53954c7857ad9e7f55ce9b0f2) Thanks [@whitphx](https://github.com/whitphx)! - Serialize dataframes through pyarrow and Arrow IPC, as Streamlit does. Pyodide 314 bundles pyarrow, so the Parquet workaround Stlite used instead (fastparquet in Python, parquet-wasm in the frontend) is gone, and the Streamlit fork no longer patches anything Arrow-related.
  
  `st.dataframe`, `st.data_editor`, `st.table` and Arrow-backed charts now handle column types exactly as Streamlit does: interval and period columns, date and time objects, set and tuple values, and non-string column names keep their types instead of being converted to strings as the Parquet path did. Large dataframes are delivered lazily as in Streamlit (above 150,000 rows, or with `lazy=True`), which Stlite previously disabled. The frontend no longer loads the 5.5 MB parquet-wasm module; the Python runtime installs pyarrow (about 10 MB to download) instead. Booting an app no longer imports pandas, and pyarrow with it, unless the app itself does.
  
  `@stlite/cloudflare` no longer supports elements that send data through Arrow: `st.dataframe`, `st.data_editor`, `st.table`, `st.write` with a dataframe, and charts such as `st.line_chart` and `st.altair_chart`. pyarrow exceeds the Cloudflare Workers script size and memory limits, so the Worker installs a stub in its place that makes these elements raise an error explaining this. Every other element works as before, and the hello sample drops its Plotting demo and shows the DataFrame demo's table as text.

- [#2094](https://github.com/whitphx/stlite/pull/2094) [`376466f`](https://github.com/whitphx/stlite/commit/376466f3e50d24b53954c7857ad9e7f55ce9b0f2) Thanks [@whitphx](https://github.com/whitphx)! - Upgrade the browser runtime from Pyodide 0.29.3 to 314.0.3, which moves apps from Python 3.13 to Python 3.14 and brings pandas 3, NumPy 2.4, protobuf 7, matplotlib 3.10, and Pillow 12. It also picks up the upstream fix for the JSPI-related crash that multipage apps hit after many Python async calls ([#1493](https://github.com/whitphx/stlite/issues/1493)).
  
  Packages you pin in `requirements.txt` must have wheels for the new interpreter, and code relying on pandas 2 behavior may need updating.
  
  Pyodide 314 no longer loads in classic web workers, so `@stlite/browser` now runs Python in a module worker in production builds too, as the other packages already did. Browsers without module worker support (such as Firefox before 114) can no longer run it. A `workerType: "classic"` passed to `@stlite/react`'s `createKernel()` no longer works.
  
  `@stlite/cloudflare` stays on Pyodide's 0.29.x line (0.29.3 → 0.29.4), since the wheels it vendors have to match the Python that Cloudflare's Worker runtime executes — 3.13 on the stable `python_workers` flag. To let the two lines move independently, `@stlite/app-packager`'s vendoring entry points take an optional `pyodideModule`, and `@stlite/cloudflare` passes its own.

## 1.11.0

### Minor Changes

- [#2138](https://github.com/whitphx/stlite/pull/2138) [`bfc7b1d`](https://github.com/whitphx/stlite/commit/bfc7b1dfe8ded9df23398723daeca4d41ff6e537) Thanks [@whitphx](https://github.com/whitphx)! - The bundled Streamlit wheel no longer includes `streamlit.testing` (`AppTest`), the `streamlit hello` demo package (`streamlit.hello`), or Streamlit's agent skill files, which makes the wheel each app downloads at startup about 240 KB smaller (about 630 KB unpacked). Apps that import `streamlit.testing` or `streamlit.hello` now fail with `ModuleNotFoundError`.

- [#2135](https://github.com/whitphx/stlite/pull/2135) [`aa4d57c`](https://github.com/whitphx/stlite/commit/aa4d57cd72f92ca5540cf5dbfffe2e9c135e55bc) Thanks [@whitphx](https://github.com/whitphx)! - Rebase the Streamlit fork onto 1.65.0, picking up everything upstream shipped across 1.63 through 1.65.
  
  Streamlit 1.65 gives each session its own asyncio event loop. On Pyodide, creating that loop takes over the worker's running loop, so stlite reuses the worker's loop instead.
  
  Streamlit removed `add_rows()`. Keep the data yourself and redraw the chart into an `st.empty()` placeholder instead, as [Streamlit's own plotting demo](https://github.com/streamlit/streamlit/blob/1.65.0/lib/streamlit/hello/plotting_demo.py) does.
  
  Streamlit removed the `mapbox.token` config option. Provide a Mapbox token through the `MAPBOX_API_KEY` environment variable or PyDeck's `api_keys` instead.
  
  Shared frontend dependencies in `packages/*` follow upstream: `protobufjs` ^8.8.0, `vite-plugin-dts` ^5.1.1, `oxfmt` ^0.70.0, `oxlint` ^1.85.0. `vite` and `vitest` stay on their current releases until the newer ones clear the Yarn age gate.

## 1.10.0

### Minor Changes

- [#2129](https://github.com/whitphx/stlite/pull/2129) [`d8e866a`](https://github.com/whitphx/stlite/commit/d8e866a578ec251dda4ccc7a87b66e974c4885dd) Thanks [@whitphx](https://github.com/whitphx)! - Run Streamlit commands from a JS-invoked Python callback without any setup: a callback wrapped with `pyodide.ffi.create_proxy` or `create_once_callable`, sync or `async def`, now draws into the session of the script that created it, and so does any `asyncio` task the script starts.
  
  Until now such a callback worked only after an `add_script_run_ctx` call, spelled differently inside an `async def` callback, because stlite keyed the `ScriptRunContext` off the running task or thread. The Streamlit fork now keeps the `ScriptRunContext` in a `contextvars` variable, so tasks inherit it, and stlite wraps `create_proxy` and `create_once_callable` to run each callback inside the context captured when the proxy was created. An `add_script_run_ctx` call made inside the callback keeps working, but one made at script level no longer reaches a callable that Pyodide converts to a JS function on its own, so wrap such a callable with `create_proxy` instead. Passing a thread other than the current one now raises `TypeError`, since stlite runs Python on a single thread.

## 1.9.2

### Patch Changes

- [#2125](https://github.com/whitphx/stlite/pull/2125) [`762f6ab`](https://github.com/whitphx/stlite/commit/762f6ab2a136e70d615e76a3b9f5fad2726bed0f) Thanks [@whitphx](https://github.com/whitphx)! - Let Streamlit commands run from a Python callback that JS invokes outside any asyncio task, such as a `pyodide.ffi.create_proxy` callback fired by `setTimeout` or a JS library's progress callback.
  
  Stlite keys the `ScriptRunContext` off the running asyncio task, and such a callback has none, so every `st.*` call from it failed with `AttributeError: 'NoneType' object has no attribute 'get_name'`. The context now falls back to the thread object when no task is running, so the recipe Streamlit documents for worker threads, `add_script_run_ctx(threading.current_thread(), ctx)`, works from such a callback too, whether the callback attaches the context itself or the script attached it beforehand. An `async def` callback runs as its own task and has to call `add_script_run_ctx(ctx=ctx)` inside itself.

## 1.9.1

### Patch Changes

- [#2124](https://github.com/whitphx/stlite/pull/2124) [`e805cae`](https://github.com/whitphx/stlite/commit/e805cae984bb372414bc3938c5109bf6a8aef840) Thanks [@whitphx](https://github.com/whitphx)! - Wait for `parquet-wasm` to finish instantiating before parsing a dataframe.
  
  Stlite parses Arrow payloads through `parquet-wasm`, whose reader throws until its WebAssembly module is instantiated. The initializer was started but never awaited, so an app that rendered a dataframe or an Arrow-backed chart before the 5.5 MB module finished loading took the page down with `Cannot read properties of undefined (reading '__wbindgen_add_to_stack_pointer')`. Bundling the Python runtime into the Cloudflare Worker script made that the common case rather than a rare one, because the app now boots without waiting on a runtime download first.

## 1.9.0

### Minor Changes

- [#2110](https://github.com/whitphx/stlite/pull/2110) [`e56275c`](https://github.com/whitphx/stlite/commit/e56275c7ef594260b944403d9a5f6e2fea275b46) Thanks [@whitphx](https://github.com/whitphx)! - Rebase the Streamlit fork onto 1.62.0, picking up everything upstream shipped across 1.58 through 1.62.
  
  Streamlit removed Base Web (`baseui` and `styletron-*`) from its frontend over those releases, so `@stlite/react` no longer mounts the `StyletronProvider` and `BaseProvider` wrappers. The `BaseProvider` also restated the app's text styles on Base Web's portal host, which stlite needs because it scopes those styles to the `stlite-root` element rather than to `body`; overlays now portal through Streamlit's own `PortalProvider`, so those styles move onto the hosts it marks with `data-st-overlay-root`.
  
  Streamlit's new lazy dataframe delivery stays off under stlite. It slices a `pyarrow.Table` per chunk, and pyarrow has no Pyodide build, so `st.dataframe` keeps rendering through the existing eager Parquet path at every size. Passing `lazy=True` explicitly now raises a `StreamlitAPIException` instead of failing inside the pyarrow stub.
  
  Two other new upstream features start OS threads, which Pyodide refuses. `@st.fragment(parallel=True)` now runs its fragment inline, and `st.skeleton()` used as a context manager schedules its delayed reveal on an asyncio task, matching what `st.spinner` already does.
  
  Shared frontend dependencies in `packages/*` follow upstream: `typescript` ^6.0.3, `vite` ^8.2.1, `vitest` ^4.1.10, `vite-plugin-dts` ^5.0.3, `protobufjs` ^8.7.2. `@stlite/react` keeps its documented `vite` ^7.1.5 pin.

## 1.8.1

### Patch Changes

- [#2069](https://github.com/whitphx/stlite/pull/2069) [`af1f67e`](https://github.com/whitphx/stlite/commit/af1f67eab404bf11737df5f411e978c0b4dae790) Thanks [@whitphx](https://github.com/whitphx)! - Fix file uploads in stlite's browser worker transport by preserving Streamlit's XSRF cookie and sending it on upload requests.

## 1.8.0

### Minor Changes

- [#2046](https://github.com/whitphx/stlite/pull/2046) [`992dda0`](https://github.com/whitphx/stlite/commit/992dda0c6a8db5625ea62e90216824c35b25b032) Thanks [@whitphx](https://github.com/whitphx)! - Rebase Streamlit fork onto 1.57.0.

  Internally, the kernel switches from the hand-rolled `stlite_lib.server.Server` HTTP/WS dispatcher to calling upstream Streamlit's Starlette ASGI app directly via a new ASGI bridge (`stlite_lib.asgi_app` on the Python side, `packages/kernel/src/asgi-bridge.ts` on the JS side). User-visible API surface is unchanged.

  To make upstream's Starlette routes work in Pyodide's single-threaded WASM environment, `stlite_lib.anyio_patch` replaces `anyio`'s `run_sync_in_worker_thread` with an inline implementation at package import. This keeps Custom Components, app-static file serving, and other anyio-backed I/O working without spawning worker threads.

## 1.7.3

### Patch Changes

- [#2026](https://github.com/whitphx/stlite/pull/2026) [`bbc1c86`](https://github.com/whitphx/stlite/commit/bbc1c863f632449e131affc5a9ab16e703b82315) Thanks [@whitphx](https://github.com/whitphx)! - Fix `make venv` failing during `pyodide xbuildenv install` after upstream Pyodide 0.29.4 shipped a `pyodide-lock.json` under a newer schema. Bump `pyodide-lock` 0.1.2 → 0.1.3 (which makes the dropped `info.version` field optional) and pin the xbuildenv install to the runtime Pyodide version so future upstream patch releases can no longer break the frozen build env.

## 1.7.2

### Patch Changes

- [#1999](https://github.com/whitphx/stlite/pull/1999) [`07500cc`](https://github.com/whitphx/stlite/commit/07500cc5e8d054ad0fc9055d7680583e14539f7f) Thanks [@whitphx](https://github.com/whitphx)! - Replace ESLint and Prettier with Oxc (oxlint + oxfmt) for linting and formatting. Dev tooling only — no runtime or API change.

## 1.7.1

### Patch Changes

- [#1982](https://github.com/whitphx/stlite/pull/1982) [`0e6e9fb`](https://github.com/whitphx/stlite/commit/0e6e9fb3c49310739dc8b3ccaed0ae5482701102) Thanks [@whitphx](https://github.com/whitphx)! - Remove web-vitals from @stlite/browser and @stlite/react that don't use it

- [#1989](https://github.com/whitphx/stlite/pull/1989) [`8746191`](https://github.com/whitphx/stlite/commit/8746191fea4668e43b48c6e61c2d494b7df4fa63) Thanks [@whitphx](https://github.com/whitphx)! - Configure a 1-week `exclude-newer` cooldown for uv resolution to reduce exposure to PyPI supply-chain attacks when resolving the Python dependencies used to build the kernel's Pyodide wheels.

## 1.7.0

### Minor Changes

- [#1971](https://github.com/whitphx/stlite/pull/1971) [`1f91a44`](https://github.com/whitphx/stlite/commit/1f91a44d6a89c3f38743ce7f34b9027d05cfab65) Thanks [@whitphx](https://github.com/whitphx)! - Rebase Streamlit fork onto 1.56.0.

## 1.6.1

### Patch Changes

- [#1973](https://github.com/whitphx/stlite/pull/1973) [`c69cf7b`](https://github.com/whitphx/stlite/commit/c69cf7bea70c56ca53ce7b199f27ab5ec2aeb2d7) Thanks [@whitphx](https://github.com/whitphx)! - Trigger a new release because the previous release failed due to a bug addressed by [#1972](https://github.com/whitphx/stlite/issues/1972). The release contains "52568e5 Thanks @whitphx! - Update Streamlit to 1.54.0" and "[#1967](https://github.com/whitphx/stlite/issues/1967) 9d0d501 Thanks @whitphx! - Update Streamlit to 1.55.0"

## 1.6.0

### Minor Changes

- [`52568e5`](https://github.com/whitphx/stlite/commit/52568e5a9f761c1de595e715dfd225c439901356) Thanks [@whitphx](https://github.com/whitphx)! - Update Streamlit to 1.54.0

- [#1967](https://github.com/whitphx/stlite/pull/1967) [`9d0d501`](https://github.com/whitphx/stlite/commit/9d0d5015aeb6b4f387e3c503264f1493a4950786) Thanks [@whitphx](https://github.com/whitphx)! - Update Streamlit to 1.55.0

## 1.5.0

### Minor Changes

- [#1920](https://github.com/whitphx/stlite/pull/1920) [`83e374d`](https://github.com/whitphx/stlite/commit/83e374d5ebe626da858c59e1b63b4634ce963253) Thanks [@whitphx](https://github.com/whitphx)! - Update Streamlit to 1.53.1

## 1.4.0

### Minor Changes

- [`cdeb54a`](https://github.com/whitphx/stlite/commit/cdeb54a521b80fe39cbf0538dfd4f12c4a7e9859) Thanks [@whitphx](https://github.com/whitphx)! - Update Streamlit to 1.52.2 (https://github.com/whitphx/stlite/pull/1919)

## 1.3.0

### Minor Changes

- [#1893](https://github.com/whitphx/stlite/pull/1893) [`6991477`](https://github.com/whitphx/stlite/commit/6991477416911a49044fbbe266ac338fecfd5b40) Thanks [@whitphx](https://github.com/whitphx)! - Update Pyodide to 0.29.3

## 1.2.0

### Minor Changes

- [#1871](https://github.com/whitphx/stlite/pull/1871) [`aef1b94`](https://github.com/whitphx/stlite/commit/aef1b94a97229e11a80836454afcd4ab2334a23f) Thanks [@whitphx](https://github.com/whitphx)! - Update Streamlit to 1.51.0

## 1.1.0

### Minor Changes

- [#1834](https://github.com/whitphx/stlite/pull/1834) [`0530e00`](https://github.com/whitphx/stlite/commit/0530e00c3a5f515ce36e85fefdfb6bd5f9c73bae) Thanks [@whitphx](https://github.com/whitphx)! - Add `src` attribute support for `<streamlit-app>` custom element to load apps from external URLs

## 1.0.1

### Patch Changes

- [#1859](https://github.com/whitphx/stlite/pull/1859) [`df56e3c`](https://github.com/whitphx/stlite/commit/df56e3c1db321cff9e9a92d03f21f32c0c14ce2b) Thanks [@whitphx](https://github.com/whitphx)! - Skip pushing browser history upon multi-page app navigations when the page is opened via file: protocol because it causes SecurityError due to the file: protocol restriction

## 1.0.0

### Major Changes

- [#1837](https://github.com/whitphx/stlite/pull/1837) [`813b89e`](https://github.com/whitphx/stlite/commit/813b89e12eaf11e6522aedd75b57ba7bfb2a8bb4) Thanks [@whitphx](https://github.com/whitphx)! - Rename `mountDocumentStyles` to `disableDocumentStyles` with inverted meaning.

  **Breaking Change:** The `mountDocumentStyles` prop/option has been renamed to `disableDocumentStyles` with inverted logic:

  - Old: `mountDocumentStyles: true` (default) meant document styles were mounted
  - New: `disableDocumentStyles: false` (default) means document styles are mounted

  **Migration:**

  - `mountDocumentStyles={true}` → remove the prop (default behavior)
  - `mountDocumentStyles={false}` → `disableDocumentStyles={true}`

## 0.97.0

### Minor Changes

- [#1821](https://github.com/whitphx/stlite/pull/1821) [`3436a4c`](https://github.com/whitphx/stlite/commit/3436a4ceee1c20ae06534693a0be2b3bc464f13d) Thanks [@whitphx](https://github.com/whitphx)! - Fix ToastContainer to be contained by the app screen region

## 0.96.0

### Minor Changes

- [#1807](https://github.com/whitphx/stlite/pull/1807) [`6f8ed99`](https://github.com/whitphx/stlite/commit/6f8ed99e53191319d6911d67876e5de8178311d6) Thanks [@whitphx](https://github.com/whitphx)! - Fix style structure to provide an option to encapsulate the style in each mounted app

## 0.95.1

### Patch Changes

- [`2722b06`](https://github.com/whitphx/stlite/commit/2722b06dbf7b1c262ddc1bf14f0ae1d74ca11556) Thanks [@whitphx](https://github.com/whitphx)! - Trigger release for https://github.com/whitphx/stlite/pull/1808 (Fix the race condition at the server initialization in SharedWorker mode) and https://github.com/whitphx/stlite/pull/1810 (Hook the task switch to reset the per-app CWD and home dir)

## 0.95.0

### Minor Changes

- [#1786](https://github.com/whitphx/stlite/pull/1786) [`430ee6f`](https://github.com/whitphx/stlite/commit/430ee6f81da90a7706c188872dad6da38941667b) Thanks [@whitphx](https://github.com/whitphx)! - Add API to call micropip.add_mock_package

## 0.94.0

### Minor Changes

- [#1763](https://github.com/whitphx/stlite/pull/1763) [`07538a5`](https://github.com/whitphx/stlite/commit/07538a5dc3652a3f80b57a8ab1739454cbbd86a7) Thanks [@whitphx](https://github.com/whitphx)! - Expose controller.\_kernel as an unstable API

## 0.93.1

### Patch Changes

- [#1754](https://github.com/whitphx/stlite/pull/1754) [`5782557`](https://github.com/whitphx/stlite/commit/5782557ada0f661aadd64ffb7071ec0f148665da) Thanks [@whitphx](https://github.com/whitphx)! - Internal package structure update

## 0.93.0

### Minor Changes

- [#1696](https://github.com/whitphx/stlite/pull/1696) [`7d71211`](https://github.com/whitphx/stlite/commit/7d71211b376e58609e272db288663bf522830457) Thanks [@whitphx](https://github.com/whitphx)! - Use @stlite/react as the foundation instead of depending on @stlite/kernel directly

- [#1696](https://github.com/whitphx/stlite/pull/1696) [`7d71211`](https://github.com/whitphx/stlite/commit/7d71211b376e58609e272db288663bf522830457) Thanks [@whitphx](https://github.com/whitphx)! - Remove `workerType` option from `mount()`

## 0.92.0

### Minor Changes

- [#1748](https://github.com/whitphx/stlite/pull/1748) [`f29abb7`](https://github.com/whitphx/stlite/commit/f29abb755fe5fb20ac0cd8ee2e1b6aa21c99977d) Thanks [@whitphx](https://github.com/whitphx)! - Hashing asset file names

- [#1742](https://github.com/whitphx/stlite/pull/1742) [`a83a1e4`](https://github.com/whitphx/stlite/commit/a83a1e4c14ce6945b9bef5f73233fba679ff9e76) Thanks [@whitphx](https://github.com/whitphx)! - Emit font files separately from the main CSS file to prevent the CSS file from becoming huge

- [#1747](https://github.com/whitphx/stlite/pull/1747) [`5ae4026`](https://github.com/whitphx/stlite/commit/5ae4026061fc33a3342313b27dc2f41bfa65f56a) Thanks [@whitphx](https://github.com/whitphx)! - Emit wasm files separately

## 0.91.2

### Patch Changes

- [#1716](https://github.com/whitphx/stlite/pull/1716) [`ee73e8c`](https://github.com/whitphx/stlite/commit/ee73e8c82d16602b3b72a1ec5d86c356b37b66b9) Thanks [@whitphx](https://github.com/whitphx)! - Update protoc to 26.1

- [#1715](https://github.com/whitphx/stlite/pull/1715) [`6dc03af`](https://github.com/whitphx/stlite/commit/6dc03af5f84964b1adf3ad4112287fe3f9c3c17e) Thanks [@whitphx](https://github.com/whitphx)! - Move ConnectionManager to @stlite/kernel to avoid circular dependency between @stlite/kernel and @streamlit/connection

## 0.91.1

### Patch Changes

- [#1711](https://github.com/whitphx/stlite/pull/1711) [`a97285c`](https://github.com/whitphx/stlite/commit/a97285c82f718d6849965cfcd348f87d7fe8f835) Thanks [@whitphx](https://github.com/whitphx)! - Fix toast callback mechanism

- [#1712](https://github.com/whitphx/stlite/pull/1712) [`306c18c`](https://github.com/whitphx/stlite/commit/306c18cb81d500375c31c6e7ff62ab135ca446ff) Thanks [@whitphx](https://github.com/whitphx)! - Use event-listener-based toasts

## 0.91.0

### Minor Changes

- [#1705](https://github.com/whitphx/stlite/pull/1705) [`ed1a48b`](https://github.com/whitphx/stlite/commit/ed1a48bccfd51dbae1c643baccfa5b7932c25f86) Thanks [@whitphx](https://github.com/whitphx)! - Add runPython() method to the controller object returned from mount()

## 0.90.14

### Patch Changes

- [`4d0858c`](https://github.com/whitphx/stlite/commit/4d0858c7a8d82e29ce44c176aa255c5836522c2f) Thanks [@whitphx](https://github.com/whitphx)! - Trigger release for #1689

## 0.90.13

### Patch Changes

- [#1682](https://github.com/whitphx/stlite/pull/1682) [`e4246cc`](https://github.com/whitphx/stlite/commit/e4246cc6cb297338aeb01b9c0a82f080ddd4fb47) Thanks [@whitphx](https://github.com/whitphx)! - Use vite-plugin-lib-assets to handle the wheel file assets

## 0.90.12

### Patch Changes

- [#1672](https://github.com/whitphx/stlite/pull/1672) [`17f163a`](https://github.com/whitphx/stlite/commit/17f163afa79c03ff10b8d6e6d7c4e3ac1b57e624) Thanks [@whitphx](https://github.com/whitphx)! - Fix README about @stlite/browser preview URL

- [#1670](https://github.com/whitphx/stlite/pull/1670) [`1cd2cc3`](https://github.com/whitphx/stlite/commit/1cd2cc30a186df1e0bb92c6a36a352aa84e4f9cb) Thanks [@whitphx](https://github.com/whitphx)! - Fix release workflow

## 0.90.11

### Patch Changes

- [#1659](https://github.com/whitphx/stlite/pull/1659) [`fe90aad`](https://github.com/whitphx/stlite/commit/fe90aad6092ace0008269f791cfb666342e8841c) Thanks [@whitphx](https://github.com/whitphx)! - Fix artifact attestation verification for the preview deployment of @stlite/browser

- [#1653](https://github.com/whitphx/stlite/pull/1653) [`cfebb68`](https://github.com/whitphx/stlite/commit/cfebb68175008d65ba18faf09a9c3ddfa14d96e6) Thanks [@whitphx](https://github.com/whitphx)! - Serve @stlite/browser on Cloudflare Pages

## 0.90.10

### Patch Changes

- [#1656](https://github.com/whitphx/stlite/pull/1656) [`66c40ed`](https://github.com/whitphx/stlite/commit/66c40edd433b51292df1884bcdeb0b54140076eb) Thanks [@whitphx](https://github.com/whitphx)! - Fix release flow

## 0.90.9

### Patch Changes

- [#1654](https://github.com/whitphx/stlite/pull/1654) [`0663d85`](https://github.com/whitphx/stlite/commit/0663d856138cd3f1db36e86c650bcba724552242) Thanks [@whitphx](https://github.com/whitphx)! - Fix release workflow

## 0.90.8

### Patch Changes

- [#1650](https://github.com/whitphx/stlite/pull/1650) [`9302dbc`](https://github.com/whitphx/stlite/commit/9302dbc7a1618daf93d23499295fbbcf3a61b775) Thanks [@whitphx](https://github.com/whitphx)! - Fix artifact attestation verification steps in the release workflow

## 0.90.7

### Patch Changes

- [#1649](https://github.com/whitphx/stlite/pull/1649) [`59813b9`](https://github.com/whitphx/stlite/commit/59813b98567b29c6526b00c53d90a83e2811d885) Thanks [@whitphx](https://github.com/whitphx)! - Fix GitHub release generation

## 0.90.6

### Patch Changes

- [#1646](https://github.com/whitphx/stlite/pull/1646) [`19bdd4c`](https://github.com/whitphx/stlite/commit/19bdd4c788b4c30c8a181c9291a5b9c5dd6564b8) Thanks [@whitphx](https://github.com/whitphx)! - Fix Changesets release management

## 0.90.5

### Patch Changes

- [#1644](https://github.com/whitphx/stlite/pull/1644) [`53d4e0f`](https://github.com/whitphx/stlite/commit/53d4e0ffd4ca89ba2d907a4c19672ddd64304200) Thanks [@whitphx](https://github.com/whitphx)! - Fix Changeset release management

## 0.90.4

### Patch Changes

- [#1642](https://github.com/whitphx/stlite/pull/1642) [`bf43505`](https://github.com/whitphx/stlite/commit/bf435059821452bbeca84faf3162de6a896e7c98) Thanks [@whitphx](https://github.com/whitphx)! - Fix Changeset release management

## 0.90.3

### Patch Changes

- [#1640](https://github.com/whitphx/stlite/pull/1640) [`6013de2`](https://github.com/whitphx/stlite/commit/6013de2722f747dfbdea4b84263ec42c196f967f) Thanks [@whitphx](https://github.com/whitphx)! - Fix Changesets release workflow

## 0.90.2

### Patch Changes

- [`26bb24f`](https://github.com/whitphx/stlite/commit/26bb24f4b7d96a1339172295baea2d811d7a0ce9) Thanks [@whitphx](https://github.com/whitphx)! - Release management by Changesets

## 0.90.1

### Patch Changes

- [#1630](https://github.com/whitphx/stlite/pull/1630) [`ef83ced`](https://github.com/whitphx/stlite/commit/ef83ced9f3543587007a02be377a8920f919ec00) Thanks [@whitphx](https://github.com/whitphx)! - Introduce Changesets for publishing workflow
