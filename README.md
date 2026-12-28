# Lumen Study

An original, local-first PDF reading, annotation, and study-notes workspace.

> **Working name:** Lumen Study (easy to change in `src/constants/tools.ts`). Not affiliated with Flexcil.

## What It Does
- **Local-first document library** with empty state, local `.pdf` import, search/filter, and a built-in synthetic 3-page Biology sample PDF.
- **Split study workspace** with a dark graph-grid notes canvas on the left, a real `pdfjs-dist` PDF reader on the right, and a draggable divider (plus Notes-only and PDF-only layout modes).
- **Top contextual tool shelf** where every tool button has a distinct, original 24×24 inline SVG symbol centered above its text label.
- **Narrow collapsible left utility rail** (Pages, Bookmarks, Library, Quick ink colors) — no permanent right-side dock.
- **Annotation tools:** Select, Fountain pen, Ballpoint, Pencil, Brush, Highlighter, Laser (transient fading trail), Stroke Eraser, Text, and Rectangle Shape. (Lasso and Image are honestly marked disabled / coming soon.)
- **Undo / Redo**, **Save status indicator** (`Saving…` / `Saved` / `Could not save`), **Bookmarks**, **Search modal**, and **JSON backup export**.
- **Privacy by default:** Source PDFs are never modified. No accounts, analytics, or network uploads.

## Setup & Commands
```bash
npm install
npm run dev        # Start Vite dev server (0.0.0.0:5173)
npm run typecheck  # TypeScript strict check
npm run build      # Production build to dist/
```

## Documentation
- `PROGRESS.md` — milestone status and verification history
- `docs/KNOWN_LIMITATIONS.md` — honest list of missing, partial, or environment-blocked features
- `docs/DESIGN_SYSTEM.md` — tokens, layout constraints, and icon inventory
