# Known Limitations

- **Windows / Tauri 2 packaging:** Not built or verified in this sandbox because `rustc`, `cargo`, Tauri CLI, WebView2, and Windows build tools are not installed. The frontend is structured cleanly for Tauri 2 wrapping on a Windows machine.
- **Native filesystem access:** Currently uses browser-local IndexedDB (for PDF binary blobs) and localStorage (for document metadata, notes, bookmarks, and vector annotations).
- **Disabled / planned tools:** `Image` (stamp local image) is visibly disabled in the tool shelf with an honest tooltip. (`Lasso` selection and move is implemented.)
- **Annotated PDF export:** Export currently downloads a JSON backup of notes, bookmarks, and vector annotations. Flattened/embedded PDF export is not yet implemented.
- **Screenshot pixel QA:** Automated browser screenshots and high-DPI Windows scaling checks were not executed in this sandbox environment.
- **No OCR / full-text PDF search:** Search matches document titles and typed user notes only.
