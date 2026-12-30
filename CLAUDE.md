# CLAUDE.md - Stlite AI Assistant Guide

**Stlite** is a serverless Streamlit running in browsers via Pyodide (Python-to-WebAssembly). No backend server needed.

- **Stack**: React + TypeScript + Vite + Pyodide(Python)
- **Monorepo**: Yarn workspaces, Makefile-orchestrated builds
- **Testing**: Vitest + Playwright
- **Streamlit fork**: Git submodule at `streamlit/` (forked customized branch named `stlite-<version>`)
  - **Branch naming and force-push policy**: While an `stlite-<version>` branch hasn't been released yet, force-pushing it on `whitphx/streamlit` is acceptable — we treat it as a working branch. Once the version is released, the branch is frozen; the next round of fixes goes onto a new branch named `stlite-<version>-2` (and so on) rather than rewriting history on the released branch.

## Repository Structure

```
packages/
  common/          # Shared TS types (base package, no deps)
  kernel/          # Core Pyodide runtime & worker management
    py/stlite-lib/ # Python: custom Streamlit server (replaces streamlit.web)
    py/streamlit/  # Compiled Streamlit wheel for Pyodide
  react/           # React bindings (StliteApp, StliteAppWithToast)
  browser/         # Browser-mountable API (mount(), <streamlit-app>)
  desktop/         # Electron desktop app
  sharing/         # App sharing service
  sharing-editor/  # Editor app for the sharing service (Monaco editor)
  sharing-common/  # Shared code for sharing (protobuf)
  tooling/         # Build utilities
streamlit/         # Git submodule: whitphx's Streamlit fork
docs/              # Documentation site (Astro Starlight), see below
.make/             # Sentinel files for incremental builds
```

**Dependency graph**: common -> kernel -> react -> browser / desktop / sharing

## Development Setup & Building

See `CONTRIBUTING.md` for environment setup, dev workflows per package, and building.

**Key points for AI assistants**:

- **Always use Makefile targets** (`make browser`, `make kernel`, etc.) - they handle dependency ordering via sentinel files in `.make/`.
- **Do NOT run `cd packages/X && yarn build` directly** - dependencies may not be built.
- `NODE_OPTIONS="--max-old-space-size=12288"` is set in Makefile to prevent heap errors.

## Testing

```bash
# Unit tests (Vitest) - per package
cd packages/<pkg> && yarn test
cd packages/<pkg> && yarn test:watch
make kernel-test   # With proper build deps

# E2E tests (Playwright)
cd packages/browser/e2e-tests
yarn install && yarn install:browsers && yarn test

# Python tests (pytest)
cd packages/kernel/py/stlite-lib && uv run pytest
```

- Vitest uses `jsdom` environment (not happy-dom, due to iframe issues)
- Prefer `make kernel-test` for kernel tests (it builds required wheels). Run `make stlite-lib-wheel streamlit-wheel streamlit-frontend-lib` manually only if you call `cd packages/kernel && yarn test` directly.
- Test file naming: `*.spec.ts` for pure unit tests; `*.test.ts` for heavier integration tests that exec subprocesses, load Pyodide, or otherwise reach beyond a single module (e.g. `kernel.test.ts`, `worker-runtime.test.ts`, `parity.test.ts`). Vitest picks up both.

## Code Quality

```bash
# TypeScript
cd packages/<pkg>
yarn check:lint # or yarn fix:lint   (oxlint)
yarn check:format # or yarn fix:format (oxfmt)

# Python (stlite-lib)
cd packages/kernel/py/stlite-lib
uv run ruff check . && uv run ruff format . && uv run pyright
```

- Lint: oxlint (`.oxlintrc.json` at repo root), Format: oxfmt (`.oxfmtrc.json`, 2 spaces, semicolons, printWidth 80)
- Unused vars/args with `_` prefix are allowed repo-wide (`argsIgnorePattern: "^_"` etc.)
- Git hooks (Husky): pre-commit runs lint-staged (oxfmt on all formatter-supported files, oxlint --fix on JS/TS)
- Commits: conventional format `type(scope): summary`

## Changeset Management

Each PR that introduces user-facing changes (new features, bug fixes, breaking changes) MUST include a Changeset file created via `yarn changeset`. This ensures proper versioning and changelog generation.

```bash
yarn changeset
```

**For AI assistants**: After implementing any meaningful user-facing change (new feature, bug fix, dependency update like a Streamlit rebase, breaking change), ask the user whether a changeset fragment should be added so it isn't forgotten before the PR is opened.

## Architecture

**Worker-based**: Python runs in Web Workers (Dedicated or SharedWorker) via Pyodide. Main thread handles React UI, communicates via `postMessage`.

**Streamlit integration**: Stlite uses `streamlit.runtime` but replaces `streamlit.web` (Tornado) with `stlite-lib` (custom server at `packages/kernel/py/stlite-lib/stlite_lib/`). Key files: `server/Server.py`, `codemod.py` (AST transforms).

**File systems**: MEMFS (default, ephemeral), IDBFS (persistent via IndexedDB), NODEFS (desktop only).

## Documentation, Demos & E2E Tests

### Documentation Site (`docs/`)

Astro Starlight site with pages for `@stlite/browser`, `@stlite/react`, and `@stlite/desktop`. Uses a **single source of truth** approach: demo files and package versions are imported directly from the workspace packages, not duplicated.

### Demos as Shared Fixtures

The `demos/` directories in `packages/browser/` and `packages/react/` serve **triple purpose**:

1. **Local dev entry points** — `packages/*/index.html` is the Vite dev server entrypoint (served by `yarn start`). Demo apps should be linked from it so developers can navigate to them during local development.
2. **E2E test fixtures** — Built into test-ready pages and served during Playwright tests. The E2E tests are in `packages/*/e2e-tests/`.
3. **Documentation examples** — Imported as raw content into `docs/` MDX pages with CDN URLs substituted via `{{STLITE_JS_URL}}`/`{{STLITE_CSS_URL}}` placeholders. The documentation sources are in `docs/src/content/`.

### E2E Test Setup

Each E2E suite has a `playwright.config.ts` that defines HTTP servers, browser projects, and timeouts. Both suites use extended timeouts to account for Pyodide loading time. See each config for details.

### Playwright Snapshot Testing (`@stlite/react`)

The `@stlite/react` E2E suite uses Playwright's `toHaveScreenshot()` for visual regression testing. Snapshot baselines must be generated on Linux to match CI.

```bash
# 1. Build @stlite/react, which the demos bundle along with its wheels
make react

# 2. e2e-tests sits outside the root workspaces and installs its own deps
cd packages/react/e2e-tests && yarn install

# 3. Build the demo pages on the host, then update the snapshots inside a
#    Docker container (Linux-consistent rendering)
yarn test:docker:update-snapshots

# 4. Commit the generated/updated .png files from snapshots/
```

- **Scripts**: `scripts/update-snapshots-linux.sh` calls `scripts/run-in-docker.sh --update-snapshots`, which runs Playwright inside `mcr.microsoft.com/playwright` Docker image.
- **Snapshot location**: `packages/react/e2e-tests/snapshots/`
- **Demo build output**: `packages/react/e2e-tests/demo-dist/` (built from `vite.demo.config.ts`)
- **When adding a new demo with screenshots**: Add it to `vite.demo.config.ts` rollup inputs, then run `yarn test:docker:update-snapshots` to generate the baseline image.

## Critical Constraints

### Python Version

**Minor version MUST match Pyodide**: The minor version of the Python specified in `.python-version` must match the one bundled in the Pyodide runtime (e.g. Python 3.14 for Pyodide 314.x), and the Makefile enforces this. This ensures compatibility of built wheels and bytecode and prevents runtime errors. The patch version does not need to match Pyodide's; pin it to the latest CPython patch release of that minor to pick up security fixes. Renovate opens patch-only PRs for `.python-version`, and the `test` CI job's Python version check (`.github/scripts/check-python-version.sh`) fails when its minor diverges from the Pyodide release in `packages/kernel/package.json`. When Pyodide moves to a new Python minor, bump `.python-version` to that minor in the same PR.

### Pyodide Compatibility

- Only pure Python or pre-built-for-Pyodide packages work
- Check: https://pyodide.org/en/stable/usage/packages-in-pyodide.html
- `time.sleep()` is NO-OP - use `await asyncio.sleep()` instead
- Top-level `await` IS supported in Stlite (unlike standard Streamlit)
- Use async generators for `st.write_stream()`

### Streamlit Web Module

**Never import `streamlit.web`** in stlite-lib (Tornado can't run on Pyodide). Use `stlite_lib.server.Server` instead. `streamlit.runtime` is safe.

### HTTP Libraries

Known to work in this repo: `requests`, `urllib`, `urllib3`, `pyodide.http.pyfetch()`. Many other networking libraries (e.g., `httpx`, `aiohttp`) may not be compatible with Pyodide—verify against Pyodide docs and this repo before using them.

### Build Gotchas

- Sentinel files in `.make/` track build state - always `@touch $@` in Makefile targets
- Wheel filenames include Python version - use `@stlite/tooling get-streamlit-wheel-file-name`
- Build order matters: use `make <target>`, not `yarn build` directly

## Common Tasks

**Add JS dependency**: `cd packages/<pkg> && yarn add <pkg>`, then `make <target>` from root.

**Add Python dependency**: `cd packages/kernel/py/stlite-lib && uv add <pkg>`, then `make stlite-lib-wheel`.

**Update Streamlit / sample apps / release**: See `CONTRIBUTING.md`.

**Pre-PR checklist**: `make kernel-test`, E2E tests, `yarn tsc --noEmit`, `yarn check:lint`, `yarn check:format`, `corepack yarn cspell`, `yarn changeset`.

When `cspell` flags a real term (a new technical word, an upstream API name, a helper symbol — not a typo), add it to the appropriate section of `cspell.json`'s `words` array rather than ignoring it locally. cspell matches case-insensitively, so add the lowercase form once (`asgi` covers `ASGI` / `Asgi` / `asgi's`).
