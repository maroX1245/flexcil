# Lumen Study — Architecture & Storage Migration Plan

## Current Runtime Architecture
- **Frontend:** React 19 + TypeScript + Vite (`src/`), built to static assets in `dist/`.
- **PDF Rendering:** Mozilla `pdfjs-dist` (`Apache-2.0`) with a locally bundled worker (`pdf.worker.min.mjs`). Zero CDN or network dependency.
- **Storage Boundary:** `src/storage/adapter.ts` defines `StorageAdapter`.
  - Active implementation: `WebStorageAdapter` (`src/storage/webAdapter.ts`).
  - Document metadata, bookmarks, page-linked typed notes, vector annotations, and split ratio: `localStorage` (`lumen-study-v1:docs`, `lumen-study-v1:prefs`).
  - PDF binary blobs: `IndexedDB` (`lumen-study-v1-blobs`, object store `pdfs`).
  - Source PDFs imported from disk are never modified.
  - JSON backups **include** typed notes, bookmarks, and vector annotations and **exclude** the original PDF binary file.

## Safe Migration Plan (Web Storage → Tauri 2 Rust/SQLite)
1. **Backup first:** Before migrating, export a timestamped JSON snapshot of `lumen-study-v1:docs` and `lumen-study-v1:prefs` into an app-owned backup directory.
2. **Idempotent migration marker:** Record `migration_version = 1` in SQLite only after every document row, note, bookmark, annotation, and PDF blob succeeds inside a transaction.
3. **Never delete originals:** Leave `IndexedDB`/`localStorage` intact until the user verifies their library or explicitly clears legacy browser storage.
4. **External vs. managed PDFs:** On desktop, prefer storing a stable document ID + external file path (with checksum/size check) or an optional managed copy inside the app data directory, never modifying or deleting the user's original PDF.
5. **Narrow Tauri capabilities:** Expose only specific Rust commands (`load_documents`, `save_documents`, `read_pdf`, `write_backup`) rather than broad `fs` permissions.

## Steps to Build the Tauri 2 Windows Desktop App (on Windows 10/11)
This Linux sandbox does not have `rustc`, `cargo`, Tauri CLI, WebView2, or Windows build tools. On a Windows 10/11 machine:
1. Install Rust (`rustup`), Visual Studio C++ Build Tools, and WebView2 Runtime.
2. Install the Tauri CLI:
   ```powershell
   npm install -D @tauri-apps/cli@^2
   npx tauri init
   ```
   Configure `frontendDist` as `../dist`, `devUrl` as `http://localhost:5173`, `beforeBuildCommand` as `npm run build`, and `beforeDevCommand` as `npm run dev`.
3. Verify the Windows build:
   ```powershell
   npx tauri dev
   npx tauri build
   ```
4. Configure code signing (Authenticode / Azure Trusted Signing) before distributing any Windows installer.
