# @stlite/cloudflare

## 0.10.0

### Minor Changes

- [#2208](https://github.com/whitphx/stlite/pull/2208) [`3b4637a`](https://github.com/whitphx/stlite/commit/3b4637ad63c0da6978e48b99e741f5e92f3d383b) Thanks [@whitphx](https://github.com/whitphx)! - Upgrade the browser runtime from Pyodide 314.0.3 to 314.0.8. Python stays at 3.14 and pandas at 3.0.2, while NumPy moves to 2.4.6, lxml to 6.1.3, and scikit-image to 0.26.0. It picks up upstream fixes for `contextvars` and stack switching, and stack switching now works in Safari on iOS (18.6 or later).
  
  Pyodide no longer bundles PyMuPDF, apsw, awkward-cpp, and python-flint. The last three install from PyPI instead, but PyMuPDF has no compatible wheel there, so `pymupdf` in `requirements.txt` now fails to install. Apps that need it can list the wheel from the previous release by URL: `https://cdn.jsdelivr.net/pyodide/v314.0.3/full/pymupdf-1.27.2.2-cp314-abi3-pyemscripten_2026_0_wasm32.whl`.
  
  With `moduleAutoLoad` enabled, importing any of these four packages no longer installs it automatically, so list it in `requirements.txt`.
  
  `@stlite/cloudflare` stays on Pyodide 0.29.x and is not affected by these package changes.

## 0.9.0

### Minor Changes

- [#2204](https://github.com/whitphx/stlite/pull/2204) [`6734196`](https://github.com/whitphx/stlite/commit/6734196916dab9e8d87340eefaebba5f9f7c9333) Thanks [@whitphx](https://github.com/whitphx)! - Rebase the Streamlit fork onto 1.69.0, picking up everything upstream shipped across 1.66 through 1.69, such as `st.card` and `st.grid`.
  
  Streamlit changed its default light and dark themes, so apps that don't set their own theme colors look slightly different. For example, inline code now uses the body text color instead of green. Set `theme.codeTextColor` and the other `theme.*` options to choose your own colors.
  
  Streamlit config options set through `STREAMLIT_*` environment variables, such as `STREAMLIT_THEME_BASE`, now take effect, except in `@stlite/cloudflare`. They were ignored before, so an app that already sets one may look or behave differently.
  
  Shared frontend dependencies in `packages/*` follow upstream: `protobufjs` ^8.8.1, `react-helmet-async` ^3.2.0, `re-resizable` ^6.11.3, `vite` ^8.4.2, `vitest` ^5.1.2, `vite-plugin-dts` ^5.1.2, `oxfmt` ^0.82.0, `oxlint` ^1.97.0. `@stlite/react` stays on Vite 7.

## 0.8.2

### Patch Changes

- [#2193](https://github.com/whitphx/stlite/pull/2193) [`35c2e6a`](https://github.com/whitphx/stlite/commit/35c2e6a8cf1deb127c77dc04a3bb59e5676b8373) Thanks [@whitphx](https://github.com/whitphx)! - Show Polars DataFrames in `st.dataframe`, `st.table`, `st.write`, charts and widgets after they have been filtered or sorted. The Polars build bundled with Pyodide crashed with `PanicException: capacity overflow` when converting such DataFrames with string columns, so Streamlit now falls back to exporting them through the Arrow PyCapsule interface. The fallback also covers lazily loaded `st.dataframe` views and Categorical/Enum columns. Calling `df.to_pandas()` or `df.to_arrow()` in your own code can still hit the crash; use `pyarrow.table(df)` instead. Neither the fallback nor this workaround is available on `@stlite/cloudflare`, whose pyarrow stand-in does not provide `pyarrow.table`.

## 0.8.1

### Patch Changes

- [#2180](https://github.com/whitphx/stlite/pull/2180) [`fe2dfbd`](https://github.com/whitphx/stlite/commit/fe2dfbd9a19040b8c2e5ade7a05cdc5cb6e91e5e) Thanks [@whitphx](https://github.com/whitphx)! - Let Custom Components v2 (`st.components.v2.component`) run in Stlite. Creating or mounting one failed with `AttributeError: type object 'Runtime' has no attribute 'exists'`, and so did third-party code that calls `Runtime.instance()` or `Runtime.exists()`.

## 0.8.0

### Minor Changes

- [#2148](https://github.com/whitphx/stlite/pull/2148) [`5ddf6ff`](https://github.com/whitphx/stlite/commit/5ddf6ff7f371ed2f97167c462aa7fd422817b090) Thanks [@whitphx](https://github.com/whitphx)! - Bring back `st.dataframe`, `st.data_editor`, `st.table`, `st.write` with a dataframe, and charts such as `st.line_chart` and `st.altair_chart`, which 0.7.0 disabled. The Worker still ships without pyarrow, which exceeds the Cloudflare Workers script size and memory limits. Instead, the stand-in it installs now serializes dataframes with a pure-Python Arrow writer that produces what pyarrow would. These elements therefore handle column types as Streamlit does, and large dataframes load lazily. The hello sample gets back its Plotting demo and the DataFrame demo's table and chart.
  
  The stand-in covers only what Streamlit itself does with pyarrow. App code that imports pyarrow, pandas features backed by it such as `pd.read_parquet`, and v1 custom components that send a dataframe back to Python raise an error that says so.

## 0.7.0

### Minor Changes

- [#2094](https://github.com/whitphx/stlite/pull/2094) [`376466f`](https://github.com/whitphx/stlite/commit/376466f3e50d24b53954c7857ad9e7f55ce9b0f2) Thanks [@whitphx](https://github.com/whitphx)! - Serialize dataframes through pyarrow and Arrow IPC, as Streamlit does. Pyodide 314 bundles pyarrow, so the Parquet workaround Stlite used instead (fastparquet in Python, parquet-wasm in the frontend) is gone, and the Streamlit fork no longer patches anything Arrow-related.
  
  `st.dataframe`, `st.data_editor`, `st.table` and Arrow-backed charts now handle column types exactly as Streamlit does: interval and period columns, date and time objects, set and tuple values, and non-string column names keep their types instead of being converted to strings as the Parquet path did. Large dataframes are delivered lazily as in Streamlit (above 150,000 rows, or with `lazy=True`), which Stlite previously disabled. The frontend no longer loads the 5.5 MB parquet-wasm module; the Python runtime installs pyarrow (about 10 MB to download) instead. Booting an app no longer imports pandas, and pyarrow with it, unless the app itself does.
  
  `@stlite/cloudflare` no longer supports elements that send data through Arrow: `st.dataframe`, `st.data_editor`, `st.table`, `st.write` with a dataframe, and charts such as `st.line_chart` and `st.altair_chart`. pyarrow exceeds the Cloudflare Workers script size and memory limits, so the Worker installs a stub in its place that makes these elements raise an error explaining this. Every other element works as before, and the hello sample drops its Plotting demo and shows the DataFrame demo's table as text.

### Patch Changes

- [#2094](https://github.com/whitphx/stlite/pull/2094) [`376466f`](https://github.com/whitphx/stlite/commit/376466f3e50d24b53954c7857ad9e7f55ce9b0f2) Thanks [@whitphx](https://github.com/whitphx)! - Upgrade the browser runtime from Pyodide 0.29.3 to 314.0.3, which moves apps from Python 3.13 to Python 3.14 and brings pandas 3, NumPy 2.4, protobuf 7, matplotlib 3.10, and Pillow 12. It also picks up the upstream fix for the JSPI-related crash that multipage apps hit after many Python async calls ([#1493](https://github.com/whitphx/stlite/issues/1493)).
  
  Packages you pin in `requirements.txt` must have wheels for the new interpreter, and code relying on pandas 2 behavior may need updating.
  
  Pyodide 314 no longer loads in classic web workers, so `@stlite/browser` now runs Python in a module worker in production builds too, as the other packages already did. Browsers without module worker support (such as Firefox before 114) can no longer run it. A `workerType: "classic"` passed to `@stlite/react`'s `createKernel()` no longer works.
  
  `@stlite/cloudflare` stays on Pyodide's 0.29.x line (0.29.3 → 0.29.4), since the wheels it vendors have to match the Python that Cloudflare's Worker runtime executes — 3.13 on the stable `python_workers` flag. To let the two lines move independently, `@stlite/app-packager`'s vendoring entry points take an optional `pyodideModule`, and `@stlite/cloudflare` passes its own.

## 0.6.0

### Minor Changes

- [#2138](https://github.com/whitphx/stlite/pull/2138) [`bfc7b1d`](https://github.com/whitphx/stlite/commit/bfc7b1dfe8ded9df23398723daeca4d41ff6e537) Thanks [@whitphx](https://github.com/whitphx)! - The bundled Streamlit wheel no longer includes `streamlit.testing` (`AppTest`), the `streamlit hello` demo package (`streamlit.hello`), or Streamlit's agent skill files, which makes the wheel each app downloads at startup about 240 KB smaller (about 630 KB unpacked). Apps that import `streamlit.testing` or `streamlit.hello` now fail with `ModuleNotFoundError`.

- [#2135](https://github.com/whitphx/stlite/pull/2135) [`aa4d57c`](https://github.com/whitphx/stlite/commit/aa4d57cd72f92ca5540cf5dbfffe2e9c135e55bc) Thanks [@whitphx](https://github.com/whitphx)! - Rebase the Streamlit fork onto 1.65.0, picking up everything upstream shipped across 1.63 through 1.65.
  
  Streamlit 1.65 gives each session its own asyncio event loop. On Pyodide, creating that loop takes over the worker's running loop, so stlite reuses the worker's loop instead.
  
  Streamlit removed `add_rows()`. Keep the data yourself and redraw the chart into an `st.empty()` placeholder instead, as [Streamlit's own plotting demo](https://github.com/streamlit/streamlit/blob/1.65.0/lib/streamlit/hello/plotting_demo.py) does.
  
  Streamlit removed the `mapbox.token` config option. Provide a Mapbox token through the `MAPBOX_API_KEY` environment variable or PyDeck's `api_keys` instead.
  
  Shared frontend dependencies in `packages/*` follow upstream: `protobufjs` ^8.8.0, `vite-plugin-dts` ^5.1.1, `oxfmt` ^0.70.0, `oxlint` ^1.85.0. `vite` and `vitest` stay on their current releases until the newer ones clear the Yarn age gate.

## 0.5.0

### Minor Changes

- [#2129](https://github.com/whitphx/stlite/pull/2129) [`d8e866a`](https://github.com/whitphx/stlite/commit/d8e866a578ec251dda4ccc7a87b66e974c4885dd) Thanks [@whitphx](https://github.com/whitphx)! - Run Streamlit commands from a JS-invoked Python callback without any setup: a callback wrapped with `pyodide.ffi.create_proxy` or `create_once_callable`, sync or `async def`, now draws into the session of the script that created it, and so does any `asyncio` task the script starts.
  
  Until now such a callback worked only after an `add_script_run_ctx` call, spelled differently inside an `async def` callback, because stlite keyed the `ScriptRunContext` off the running task or thread. The Streamlit fork now keeps the `ScriptRunContext` in a `contextvars` variable, so tasks inherit it, and stlite wraps `create_proxy` and `create_once_callable` to run each callback inside the context captured when the proxy was created. An `add_script_run_ctx` call made inside the callback keeps working, but one made at script level no longer reaches a callable that Pyodide converts to a JS function on its own, so wrap such a callable with `create_proxy` instead. Passing a thread other than the current one now raises `TypeError`, since stlite runs Python on a single thread.

## 0.4.1

### Patch Changes

- [#2125](https://github.com/whitphx/stlite/pull/2125) [`762f6ab`](https://github.com/whitphx/stlite/commit/762f6ab2a136e70d615e76a3b9f5fad2726bed0f) Thanks [@whitphx](https://github.com/whitphx)! - Let Streamlit commands run from a Python callback that JS invokes outside any asyncio task, such as a `pyodide.ffi.create_proxy` callback fired by `setTimeout` or a JS library's progress callback.
  
  Stlite keys the `ScriptRunContext` off the running asyncio task, and such a callback has none, so every `st.*` call from it failed with `AttributeError: 'NoneType' object has no attribute 'get_name'`. The context now falls back to the thread object when no task is running, so the recipe Streamlit documents for worker threads, `add_script_run_ctx(threading.current_thread(), ctx)`, works from such a callback too, whether the callback attaches the context itself or the script attached it beforehand. An `async def` callback runs as its own task and has to call `add_script_run_ctx(ctx=ctx)` inside itself.

## 0.4.0

### Minor Changes

- [#2115](https://github.com/whitphx/stlite/pull/2115) [`5e87ca9`](https://github.com/whitphx/stlite/commit/5e87ca9062c3fdeb09893a192b3a21f063e21720) Thanks [@whitphx](https://github.com/whitphx)! - Bundle the Python runtime into the Worker script by default. Cloudflare now caps a script at 64 MiB uncompressed on every plan instead of 3 MiB (Free) or 10 MiB (Paid) after gzip, and the packaged runtime fits that with room to spare, so a cold start no longer fetches and unpacks the runtime from static assets before the first `import streamlit`.
  
  The previous layout is still available as `--asset-runtime`, which keeps the packed libraries compressed in the isolate and is worth the extra cold-start work for an app running close to the 128 MB isolate limit.

- [#2123](https://github.com/whitphx/stlite/pull/2123) [`f7af537`](https://github.com/whitphx/stlite/commit/f7af537e00862cc6babebe9d33a04165c78077d2) Thanks [@whitphx](https://github.com/whitphx)! - Remove the `--bundled-runtime` flag. Bundling the Python runtime into the Worker script is the default, so the flag selected the behaviour you already get; `--asset-runtime` is the flag that changes it. Builds still passing `--bundled-runtime` now fail with an unknown-argument error instead of being silently ignored, and the fix is to drop it from the command.

### Patch Changes

- [#2124](https://github.com/whitphx/stlite/pull/2124) [`e805cae`](https://github.com/whitphx/stlite/commit/e805cae984bb372414bc3938c5109bf6a8aef840) Thanks [@whitphx](https://github.com/whitphx)! - Wait for `parquet-wasm` to finish instantiating before parsing a dataframe.
  
  Stlite parses Arrow payloads through `parquet-wasm`, whose reader throws until its WebAssembly module is instantiated. The initializer was started but never awaited, so an app that rendered a dataframe or an Arrow-backed chart before the 5.5 MB module finished loading took the page down with `Cannot read properties of undefined (reading '__wbindgen_add_to_stack_pointer')`. Bundling the Python runtime into the Cloudflare Worker script made that the common case rather than a rare one, because the app now boots without waiting on a runtime download first.

## 0.3.0

### Minor Changes

- [#2110](https://github.com/whitphx/stlite/pull/2110) [`e56275c`](https://github.com/whitphx/stlite/commit/e56275c7ef594260b944403d9a5f6e2fea275b46) Thanks [@whitphx](https://github.com/whitphx)! - Rebase the Streamlit fork onto 1.62.0, picking up everything upstream shipped across 1.58 through 1.62.
  
  Streamlit removed Base Web (`baseui` and `styletron-*`) from its frontend over those releases, so `@stlite/react` no longer mounts the `StyletronProvider` and `BaseProvider` wrappers. The `BaseProvider` also restated the app's text styles on Base Web's portal host, which stlite needs because it scopes those styles to the `stlite-root` element rather than to `body`; overlays now portal through Streamlit's own `PortalProvider`, so those styles move onto the hosts it marks with `data-st-overlay-root`.
  
  Streamlit's new lazy dataframe delivery stays off under stlite. It slices a `pyarrow.Table` per chunk, and pyarrow has no Pyodide build, so `st.dataframe` keeps rendering through the existing eager Parquet path at every size. Passing `lazy=True` explicitly now raises a `StreamlitAPIException` instead of failing inside the pyarrow stub.
  
  Two other new upstream features start OS threads, which Pyodide refuses. `@st.fragment(parallel=True)` now runs its fragment inline, and `st.skeleton()` used as a context manager schedules its delayed reveal on an asyncio task, matching what `st.spinner` already does.
  
  Shared frontend dependencies in `packages/*` follow upstream: `typescript` ^6.0.3, `vite` ^8.2.1, `vitest` ^4.1.10, `vite-plugin-dts` ^5.0.3, `protobufjs` ^8.7.2. `@stlite/react` keeps its documented `vite` ^7.1.5 pin.

## 0.2.1

### Patch Changes

- [#2097](https://github.com/whitphx/stlite/pull/2097) [`da5e2a6`](https://github.com/whitphx/stlite/commit/da5e2a604c94dcf999e4123a736951dd2e454148) Thanks [@whitphx](https://github.com/whitphx)! - Construct the response `Headers` in the Cloudflare Workers adapter by passing the ASGI header pairs to `js.Headers.new()` directly, dropping the intermediate conversion. No behavior change.

## 0.2.0

### Minor Changes

- [#2077](https://github.com/whitphx/stlite/pull/2077) [`e72edf6`](https://github.com/whitphx/stlite/commit/e72edf6c155b27e4878e413b6c1f731734932b13) Thanks [@whitphx](https://github.com/whitphx)! - Add `@stlite/cloudflare`, a CLI that packages a local Streamlit project into a self-contained, deployable Cloudflare Python Workers directory (`stlite-cloudflare build <path> -o <out>`), running the stlite-patched Streamlit runtime server-side. Deploy the output with Wrangler.
