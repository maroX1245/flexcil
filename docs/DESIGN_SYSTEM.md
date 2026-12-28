# Lumen Study — Design System

## Core Layout Direction
- **Top application bar** (`44px`, `#1e2430`): navigation, brand mark, document title, layout mode toggle (Notes / Split / PDF), undo/redo, save status badge, search, export, settings.
- **Second contextual tool shelf** (`68px`, `#232a38`): vertical symbol-over-label tool buttons (`58px` height, `54px` min width, `22px` icon centered above label with `4px` gap), followed by contextual Color and Size settings.
- **Narrow left utility rail** (`48px` collapsed, `220px` drawer expanded): Pages, Bookmarks, Library, and quick ink swatches.
- **No permanent right-side dock.**
- **Split canvas:** Draggable `6px` divider between the dark graph-grid notes canvas (`#1f252e`) and the light neutral PDF reading canvas (`#f4f5f7`).

## Icon Inventory (`src/components/icons/ToolIcons.tsx`)
All tool icons are original inline SVGs using `viewBox="0 0 24 24"`, `strokeWidth="1.85"`, round caps/joins, and `aria-hidden="true"`.

| Tool ID | Label | Status | Behavior |
|---|---|---|---|
| `select` | Select | Implemented | Scroll, pan, and type notes |
| `fountain` | Fountain | Implemented | Smooth ink stroke |
| `ballpoint` | Ballpoint | Implemented | Consistent fine ink line |
| `pencil` | Pencil | Implemented | Softer lighter opacity stroke |
| `brush` | Brush | Implemented | Wide soft marker stroke |
| `highlighter` | Highlight | Implemented | Translucent multiply highlight band |
| `laser` | Laser | Implemented | Transient fading trail (not saved) |
| `eraser` | Eraser | Implemented | Removes entire touched strokes |
| `lasso` | Lasso | Implemented | Draw loop to select strokes, drag to move |
| `text` | Text | Implemented | Focuses typed notes editor |
| `shape` | Shape | Implemented | Drag to draw rectangle outline |
| `image` | Image | Disabled | Placeholder for future image stamping |
