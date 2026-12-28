# Lumen Study — Progress

## Environment & Baseline (Milestone 0)
- **OS / Runtime:** Linux sandbox with Node.js `v22.22.3`, npm `10.9.8`.
- **Rust / Cargo / Tauri CLI / Windows WebView2:** Not installed in this sandbox.
- **Repository state at start:** Empty repo containing only `README.md` (`# flexcil`).
- **Strategy:** Built Lumen Study as a real, local-first React 19 + TypeScript + Vite application powered by Mozilla `pdfjs-dist` with an explicit storage boundary (IndexedDB + localStorage) so it runs offline in the browser today and is structured cleanly for future Tauri 2 Windows desktop packaging.

## Milestones
- [x] **Milestone 0 — Environment & baseline**
- [x] **Milestone 1 — Product foundation & design system** (`tokens.css`, `global.css`, `TopBar`, `ToolShelf` with symbol-over-label SVG buttons, `LeftRail`, `ErrorBoundary`, `LibraryView`)
- [x] **Milestone 2 — PDF import & reader** (`pdfjs-dist` local worker, synthetic 3-page sample PDF generator, page navigation, zoom controls, error states)
- [x] **Milestone 3 — Annotation persistence** (Normalized SVG `StrokeSurface` for fountain, ballpoint, pencil, brush, highlighter, shape, transient laser trail, stroke eraser, undo/redo, local persistence)
- [x] **Milestone 4 — Document-linked notes & search** (Per-page editable typed notes, bookmarks drawer, title/note search modal, truthful save status indicator)
- [x] **Milestone 5 — Export & backup** (JSON backup download AND restore for notes/bookmarks/annotations; source PDF never modified)
- [x] **Milestone 5.5 — Lasso, Opacity & Live Stroke Preview** (Lasso loop selection & drag-to-move on both canvases, opacity slider, live SVG stroke preview in top tool shelf, click-to-reset 100% zoom)
- [x] **Milestone 5.8 — StorageAdapter boundary & Tauri 2 architecture docs** (`src/storage/adapter.ts`, `src/storage/webAdapter.ts`, `docs/ARCHITECTURE.md`)
- [x] **Milestone 5.9 — Automated structural tests & CI workflow** (`tests/core.test.mjs`, `.github/workflows/ci.yml` with `web-checks` and `windows-desktop-build` jobs)
- [x] **Milestone 5.95 — Minimal Tauri 2 desktop shell scaffold** (`src-tauri/Cargo.toml`, `build.rs`, `tauri.conf.json`, `capabilities/default.json`, `src/main.rs`, `src/lib.rs`)
- [x] **Milestone 6a — First real Tauri 2 Windows desktop build in CI** (GitHub Actions run `52195589733` — BOTH `web-checks` and `windows-desktop-build` passed; unsigned `.exe`/`.msi` uploaded as `lumen-study-windows-desktop-unsigned`)
- [ ] **Milestone 6b — Windows 10/11 runtime smoke test & pixel screenshot audit** (Pending user testing on Windows 10/11 + Playwright/Chromium visual QA matrix in `artifacts/ui/`)

## Verification History
- **GitHub Actions CI Run `52195589733`** (`https://github.com/maroX1245/flexcil/actions/runs/52195589733`, commit `0a2f50c` on `arena/4d8ead23-flexcil`):
  - `web-checks` (`ubuntu-latest`) — **Passed in 14s** (artifact: `lumen-study-web-dist`)
  - `windows-desktop-build` (`windows-latest`) — **Passed in 6m17s** (artifact: `lumen-study-windows-desktop-unsigned`, unsigned NSIS `.exe` and MSI `.msi` installers)
- **Fix applied between run `52194967542` (failed) and `52195589733` (passed):** Added original `src-tauri/icons/icon.ico` and `src-tauri/icons/icon.png` and referenced them in `src-tauri/tauri.conf.json`.

## Verification History
- `npm ci` — **Passed** (`0` vulnerabilities, 73 packages)
- `npm test` — **Passed** (`4/4` tests in `tests/core.test.mjs`)
- `npm run typecheck` — **Passed** (`0` errors)
- `npm run build` — **Passed** (`dist/` built cleanly in 3.13s)
- `curl -sS -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:5173/` — **HTTP 200**
- **GitHub Actions `windows-latest` job:** Added to `.github/workflows/ci.yml` (uploads `lumen-study-dist-windows` artifact, unsigned). Not yet executed on GitHub Actions because changes are uncommitted in the local workspace.
- **Browser / Screenshot Tooling Check:** `playwright`, `chromium`, `google-chrome`, and `firefox` are **not installed** in this Linux sandbox. Therefore, automated screenshot capture and high-DPI/150% visual pixel QA were **not performed** and are not claimed complete.
- **Native Windows Tooling Check:** `rustc`, `cargo`, Tauri CLI, and WebView2 are **not installed** in this Linux sandbox. Windows packaging/signing is **not verified**.

## Continuation Note for Next Session
- **Current branch:** `arena/4d8ead23-flexcil`
- **Next task (on a Windows 10/11 machine or `windows-latest` CI runner):**
  1. Verify `npm ci && npm test && npm run typecheck && npm run build`.
  2. Install `@tauri-apps/cli@^2` and run `npx tauri init` pointing `frontendDist` to `../dist`, then run `npx tauri dev` and `npx tauri build`.
  3. Capture and inspect the screenshot matrix (`1280×800`, `1920×1080`, narrow overflow, `150%` DPI scaling) under `artifacts/ui/`.
