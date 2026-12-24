---
"@stlite/kernel": patch
"@stlite/browser": patch
"@stlite/react": patch
"@stlite/desktop": patch
"@stlite/cli": patch
"@stlite/sharing": patch
"@stlite/app-packager": patch
---

Upgrade the browser runtime from Pyodide 314.0.3 to 314.0.8. Python stays at 3.14 and pandas at 3.0.2, while NumPy moves to 2.4.6, lxml to 6.1.3, and scikit-image to 0.26.0. It picks up upstream fixes for `contextvars` and stack switching, and stack switching now works in Safari on iOS (18.6 or later).

Pyodide no longer bundles PyMuPDF, apsw, awkward-cpp, and python-flint. The last three install from PyPI instead, but PyMuPDF has no compatible wheel there, so `pymupdf` in `requirements.txt` now fails to install. Apps that need it can list the wheel from the previous release by URL: `https://cdn.jsdelivr.net/pyodide/v314.0.3/full/pymupdf-1.27.2.2-cp314-abi3-pyemscripten_2026_0_wasm32.whl`.
