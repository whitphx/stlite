---
"@stlite/kernel": patch
"@stlite/browser": patch
"@stlite/react": patch
"@stlite/desktop": patch
"@stlite/sharing": patch
"@stlite/cloudflare": patch
"@stlite/cli": patch
---

Show Polars DataFrames in `st.dataframe`, `st.table`, `st.write`, charts and widgets after they have been filtered or sorted. The Polars build bundled with Pyodide crashed with `PanicException: capacity overflow` when converting such DataFrames with string columns, so Streamlit now falls back to exporting them through the Arrow PyCapsule interface. Calling `df.to_pandas()` or `df.to_arrow()` in your own code can still hit the crash; use `pyarrow.table(df)` instead. This workaround does not apply to `@stlite/cloudflare`, which ships a pyarrow stand-in without `pyarrow.table`.
