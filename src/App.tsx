import { useCallback, useEffect, useRef, useState } from 'react';
import { COLOR_PALETTE, TOOL_MAP } from './constants/tools';
import {
  deletePdfBlob,
  loadDocuments,
  loadPdfBlob,
  loadPreferences,
  saveDocuments,
  savePdfBlob,
  savePreferences,
} from './storage/storage';
import type {
  LayoutMode,
  RailTab,
  SaveStatus,
  Stroke,
  StudyDocument,
  ToolId,
  ToolSettings,
} from './types/models';
import { createSamplePdfBytes } from './utils/pdfDemo';
import { LibraryView } from './components/LibraryView';
import { LeftRail } from './components/LeftRail';
import { NotesCanvas } from './components/NotesCanvas';
import { PdfReader } from './components/PdfReader';
import { ToolShelf } from './components/ToolShelf';
import { TopBar } from './components/TopBar';
import { CloseIcon } from './components/icons/ToolIcons';

interface HistoryEntry {
  docId: string;
  target: 'pdf' | 'notes';
  page: number;
  prevStrokes: Stroke[];
  nextStrokes: Stroke[];
}

export function App() {
  const [documents, setDocuments] = useState<StudyDocument[]>(() => loadDocuments());
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [activePdfBytes, setActivePdfBytes] = useState<Uint8Array | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('split');
  const [railTab, setRailTab] = useState<RailTab>('none');
  const [splitRatio, setSplitRatio] = useState(() => loadPreferences().splitRatio);
  const [activeTool, setActiveTool] = useState<ToolId>('fountain');
  const [toolSettings, setToolSettings] = useState<ToolSettings>({
    color: COLOR_PALETTE[0],
    size: 2.5,
    opacity: 1,
  });
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [libraryError, setLibraryError] = useState<string | null>(null);

  const [undoStack, setUndoStack] = useState<HistoryEntry[]>([]);
  const [redoStack, setRedoStack] = useState<HistoryEntry[]>([]);

  const [modal, setModal] = useState<'none' | 'search' | 'export' | 'settings'>('none');
  const [searchQuery, setSearchQuery] = useState('');
  const [exportError, setExportError] = useState<string | null>(null);

  const splitAreaRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? null;

  // Persist documents whenever they change
  const persistDocs = useCallback((nextDocs: StudyDocument[]) => {
    setSaveStatus('saving');
    try {
      saveDocuments(nextDocs);
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    }
  }, []);

  const updateActiveDoc = useCallback(
    (updater: (doc: StudyDocument) => StudyDocument) => {
      if (!activeDocId) return;
      setDocuments((prev) => {
        const next = prev.map((d) => (d.id === activeDocId ? updater(d) : d));
        persistDocs(next);
        return next;
      });
    },
    [activeDocId, persistDocs]
  );

  const handleSelectTool = useCallback((tool: ToolId) => {
    const def = TOOL_MAP[tool];
    if (!def.implemented) return;
    setActiveTool(tool);
    setToolSettings((prev) => ({
      color: prev.color,
      size: def.defaultSize,
      opacity: def.defaultOpacity,
    }));
  }, []);

  const handleOpenDocument = useCallback(async (docId: string) => {
    setLibraryError(null);
    const target = documents.find((d) => d.id === docId);
    if (!target) return;
    try {
      const bytes = await loadPdfBlob(docId);
      setActivePdfBytes(bytes);
      setActiveDocId(docId);
      setCurrentPage(target.lastPage || 1);
      setUndoStack([]);
      setRedoStack([]);
      setDocuments((prev) => {
        const next = prev.map((d) =>
          d.id === docId ? { ...d, lastOpenedAt: Date.now() } : d
        );
        persistDocs(next);
        return next;
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load PDF binary.';
      setLibraryError(`Could not open "${target.title}": ${msg}`);
    }
  }, [documents, persistDocs]);

  const handleImportPdf = useCallback(async (file: File) => {
    setLibraryError(null);
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setLibraryError('Please select a valid .pdf file.');
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const id = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await savePdfBlob(id, bytes);
      const newDoc: StudyDocument = {
        id,
        title: file.name.replace(/\.pdf$/i, ''),
        fileName: file.name,
        pageCount: 1,
        addedAt: Date.now(),
        lastOpenedAt: Date.now(),
        lastPage: 1,
        bookmarks: [],
        notes: {},
        pdfStrokes: {},
        noteStrokes: {},
      };
      setDocuments((prev) => {
        const next = [newDoc, ...prev];
        persistDocs(next);
        return next;
      });
      setActivePdfBytes(bytes);
      setActiveDocId(id);
      setCurrentPage(1);
      setUndoStack([]);
      setRedoStack([]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to store PDF.';
      setLibraryError(`Import failed: ${msg}`);
    }
  }, [persistDocs]);

  const handleLoadSamplePdf = useCallback(async () => {
    setLibraryError(null);
    const existing = documents.find((d) => d.isSample);
    if (existing) {
      await handleOpenDocument(existing.id);
      return;
    }
    try {
      const bytes = createSamplePdfBytes();
      const id = `sample-biology-${Date.now()}`;
      await savePdfBlob(id, bytes);
      const sampleDoc: StudyDocument = {
        id,
        title: 'Cell Membranes — Lecture 04',
        fileName: 'cell-membranes-sample.pdf',
        pageCount: 3,
        addedAt: Date.now(),
        lastOpenedAt: Date.now(),
        lastPage: 1,
        bookmarks: [1],
        isSample: true,
        notes: {
          1: 'Cell membranes\n• Phospholipid bilayer\n  - hydrophilic heads -> water\n  - hydrophobic tails -> inward\n\nKey idea:\nSelectively permeable — controls what enters/leaves.\nPassive transport requires no ATP.',
        },
        pdfStrokes: {},
        noteStrokes: {},
      };
      setDocuments((prev) => {
        const next = [sampleDoc, ...prev];
        persistDocs(next);
        return next;
      });
      setActivePdfBytes(bytes);
      setActiveDocId(id);
      setCurrentPage(1);
      setUndoStack([]);
      setRedoStack([]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to create sample PDF.';
      setLibraryError(msg);
    }
  }, [documents, handleOpenDocument, persistDocs]);

  const handleDeleteDocument = useCallback(async (docId: string) => {
    try {
      await deletePdfBlob(docId);
    } catch {
      // Proceed removing metadata even if blob was already gone
    }
    setDocuments((prev) => {
      const next = prev.filter((d) => d.id !== docId);
      persistDocs(next);
      return next;
    });
    if (activeDocId === docId) {
      setActiveDocId(null);
      setActivePdfBytes(null);
    }
  }, [activeDocId, persistDocs]);

  const pushStroke = useCallback(
    (target: 'pdf' | 'notes', stroke: Stroke) => {
      if (!activeDoc) return;
      const mapKey = target === 'pdf' ? 'pdfStrokes' : 'noteStrokes';
      const prevStrokes = activeDoc[mapKey][currentPage] ?? [];
      const nextStrokes = [...prevStrokes, stroke];
      setUndoStack((prev) => [...prev, { docId: activeDoc.id, target, page: currentPage, prevStrokes, nextStrokes }]);
      setRedoStack([]);
      updateActiveDoc((doc) => ({
        ...doc,
        [mapKey]: { ...doc[mapKey], [currentPage]: nextStrokes },
      }));
    },
    [activeDoc, currentPage, updateActiveDoc]
  );

  const eraseStroke = useCallback(
    (target: 'pdf' | 'notes', strokeId: string) => {
      if (!activeDoc) return;
      const mapKey = target === 'pdf' ? 'pdfStrokes' : 'noteStrokes';
      const prevStrokes = activeDoc[mapKey][currentPage] ?? [];
      const nextStrokes = prevStrokes.filter((s) => s.id !== strokeId);
      if (nextStrokes.length === prevStrokes.length) return;
      setUndoStack((prev) => [...prev, { docId: activeDoc.id, target, page: currentPage, prevStrokes, nextStrokes }]);
      setRedoStack([]);
      updateActiveDoc((doc) => ({
        ...doc,
        [mapKey]: { ...doc[mapKey], [currentPage]: nextStrokes },
      }));
    },
    [activeDoc, currentPage, updateActiveDoc]
  );

  const moveStrokes = useCallback(
    (target: 'pdf' | 'notes', ids: string[], dx: number, dy: number) => {
      if (!activeDoc || ids.length === 0) return;
      const mapKey = target === 'pdf' ? 'pdfStrokes' : 'noteStrokes';
      const idSet = new Set(ids);
      updateActiveDoc((doc) => {
        const list = doc[mapKey][currentPage] ?? [];
        const updated = list.map((s) =>
          idSet.has(s.id)
            ? {
                ...s,
                points: s.points.map((p) => ({
                  ...p,
                  x: Math.max(0, Math.min(1, p.x + dx)),
                  y: Math.max(0, Math.min(1, p.y + dy)),
                })),
              }
            : s
        );
        return {
          ...doc,
          [mapKey]: { ...doc[mapKey], [currentPage]: updated },
        };
      });
    },
    [activeDoc, currentPage, updateActiveDoc]
  );

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const entry = prev[prev.length - 1];
      setRedoStack((r) => [...r, entry]);
      const mapKey = entry.target === 'pdf' ? 'pdfStrokes' : 'noteStrokes';
      setDocuments((docs) => {
        const next = docs.map((d) =>
          d.id === entry.docId ? { ...d, [mapKey]: { ...d[mapKey], [entry.page]: entry.prevStrokes } } : d
        );
        persistDocs(next);
        return next;
      });
      return prev.slice(0, -1);
    });
  }, [persistDocs]);

  const handleRedo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const entry = prev[prev.length - 1];
      setUndoStack((u) => [...u, entry]);
      const mapKey = entry.target === 'pdf' ? 'pdfStrokes' : 'noteStrokes';
      setDocuments((docs) => {
        const next = docs.map((d) =>
          d.id === entry.docId ? { ...d, [mapKey]: { ...d[mapKey], [entry.page]: entry.nextStrokes } } : d
        );
        persistDocs(next);
        return next;
      });
      return prev.slice(0, -1);
    });
  }, [persistDocs]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modal !== 'none') {
        setModal('none');
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setModal('search');
        return;
      }
      if (!activeDoc) return;
      const target = e.target as HTMLElement | null;
      const isInput = target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT');
      if (isInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'ArrowLeft' && currentPage > 1) {
        const prev = currentPage - 1;
        setCurrentPage(prev);
        updateActiveDoc((d) => ({ ...d, lastPage: prev }));
      } else if (e.key === 'ArrowRight' && currentPage < activeDoc.pageCount) {
        const next = currentPage + 1;
        setCurrentPage(next);
        updateActiveDoc((d) => ({ ...d, lastPage: next }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDoc, currentPage, handleRedo, handleUndo, modal, updateActiveDoc]);

  // Draggable split divider
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current || !splitAreaRef.current) return;
      const rect = splitAreaRef.current.getBoundingClientRect();
      const raw = (e.clientX - rect.left) / (rect.width || 1);
      const clamped = Math.max(0.25, Math.min(0.75, raw));
      setSplitRatio(clamped);
    };
    const onUp = () => {
      if (draggingRef.current) {
        draggingRef.current = false;
        savePreferences({ splitRatio });
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [splitRatio]);

  const handleRestoreBackup = async (file: File) => {
    setExportError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { document?: Partial<StudyDocument> };
      const incoming = parsed.document;
      if (!incoming || typeof incoming !== 'object' || !incoming.title) {
        throw new Error('Backup file is missing valid document metadata.');
      }
      if (activeDoc) {
        updateActiveDoc((doc) => ({
          ...doc,
          notes: incoming.notes ?? doc.notes,
          bookmarks: Array.isArray(incoming.bookmarks) ? incoming.bookmarks : doc.bookmarks,
          pdfStrokes: incoming.pdfStrokes ?? doc.pdfStrokes,
          noteStrokes: incoming.noteStrokes ?? doc.noteStrokes,
        }));
      }
      setModal('none');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid backup file.';
      setExportError(`Restore failed: ${msg}`);
    }
  };

  const handleExportBackup = () => {
    if (!activeDoc) return;
    const payload = JSON.stringify(
      { exportedAt: new Date().toISOString(), app: 'Lumen Study', document: activeDoc },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDoc.fileName.replace(/\.pdf$/i, '')}-notes-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    setModal('none');
  };

  const searchResults = documents.flatMap((doc) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: { docId: string; title: string; page: number; snippet: string }[] = [];
    if (doc.title.toLowerCase().includes(q)) {
      matches.push({ docId: doc.id, title: doc.title, page: doc.lastPage || 1, snippet: 'Title match' });
    }
    for (const [pageStr, text] of Object.entries(doc.notes)) {
      if (text.toLowerCase().includes(q)) {
        matches.push({
          docId: doc.id,
          title: doc.title,
          page: Number(pageStr),
          snippet: text.slice(0, 90),
        });
      }
    }
    return matches;
  });

  return (
    <div className="app-shell">
      <TopBar
        inWorkspace={Boolean(activeDoc)}
        documentTitle={activeDoc?.title}
        layoutMode={layoutMode}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        saveStatus={saveStatus}
        onBackToLibrary={() => setActiveDocId(null)}
        onLayoutChange={setLayoutMode}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onOpenSearch={() => setModal('search')}
        onOpenExport={() => {
          setExportError(null);
          setModal('export');
        }}
        onOpenSettings={() => setModal('settings')}
      />

      {activeDoc ? (
        <>
          <ToolShelf
            activeTool={activeTool}
            toolSettings={toolSettings}
            onSelectTool={handleSelectTool}
            onUpdateSettings={(patch) => setToolSettings((prev) => ({ ...prev, ...patch }))}
          />
          <div className="workspace-body">
            <LeftRail
              activeTab={railTab}
              onSelectTab={setRailTab}
              document={activeDoc}
              currentPage={currentPage}
              selectedColor={toolSettings.color}
              onSelectColor={(color) => setToolSettings((prev) => ({ ...prev, color }))}
              onGoToPage={(p) => {
                setCurrentPage(p);
                updateActiveDoc((d) => ({ ...d, lastPage: p }));
              }}
              onToggleBookmark={(p) => {
                updateActiveDoc((d) => ({
                  ...d,
                  bookmarks: d.bookmarks.includes(p)
                    ? d.bookmarks.filter((x) => x !== p)
                    : [...d.bookmarks, p],
                }));
              }}
              onOpenLibrary={() => setActiveDocId(null)}
            />

            <div className="split-area" ref={splitAreaRef}>
              {(layoutMode === 'split' || layoutMode === 'notes') && (
                <div
                  style={{
                    display: 'flex',
                    flex: layoutMode === 'notes' ? 1 : `0 0 ${splitRatio * 100}%`,
                    minWidth: 0,
                  }}
                >
                  <NotesCanvas
                    documentTitle={activeDoc.title}
                    currentPage={currentPage}
                    noteText={activeDoc.notes[currentPage] ?? ''}
                    strokes={activeDoc.noteStrokes[currentPage] ?? []}
                    activeTool={activeTool}
                    toolSettings={toolSettings}
                    onChangeNoteText={(text) =>
                      updateActiveDoc((d) => ({
                        ...d,
                        notes: { ...d.notes, [currentPage]: text },
                      }))
                    }
                    onAddStroke={(s) => pushStroke('notes', s)}
                    onEraseStroke={(id) => eraseStroke('notes', id)}
                    onMoveStrokes={(ids, dx, dy) => moveStrokes('notes', ids, dx, dy)}
                  />
                </div>
              )}

              {layoutMode === 'split' && (
                <div
                  className="split-divider"
                  role="separator"
                  aria-orientation="vertical"
                  aria-label="Resize notes and PDF panels"
                  tabIndex={0}
                  onPointerDown={() => {
                    draggingRef.current = true;
                  }}
                />
              )}

              {(layoutMode === 'split' || layoutMode === 'pdf') && (
                <div style={{ display: 'flex', flex: 1, minWidth: 0 }}>
                  <PdfReader
                    pdfBytes={activePdfBytes}
                    currentPage={currentPage}
                    pageCount={activeDoc.pageCount}
                    strokes={activeDoc.pdfStrokes[currentPage] ?? []}
                    activeTool={activeTool}
                    toolSettings={toolSettings}
                    onPageChange={(p) => {
                      setCurrentPage(p);
                      updateActiveDoc((d) => ({ ...d, lastPage: p }));
                    }}
                    onDocumentLoaded={(numPages) => {
                      if (numPages !== activeDoc.pageCount) {
                        updateActiveDoc((d) => ({ ...d, pageCount: numPages }));
                      }
                    }}
                    onAddStroke={(s) => pushStroke('pdf', s)}
                    onEraseStroke={(id) => eraseStroke('pdf', id)}
                    onMoveStrokes={(ids, dx, dy) => moveStrokes('pdf', ids, dx, dy)}
                  />
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <LibraryView
          documents={documents}
          errorMessage={libraryError}
          onImportPdf={(file) => void handleImportPdf(file)}
          onLoadSamplePdf={() => void handleLoadSamplePdf()}
          onOpenDocument={(id) => void handleOpenDocument(id)}
          onDeleteDocument={(id) => void handleDeleteDocument(id)}
        />
      )}

      {modal === 'search' && (
        <div className="modal-backdrop" onClick={() => setModal('none')}>
          <div className="modal-card" role="dialog" aria-modal="true" aria-label="Search library and notes" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Search library &amp; notes</h3>
              <button type="button" className="btn-secondary" style={{ height: 28, width: 28, padding: 0, justifyContent: 'center' }} onClick={() => setModal('none')} aria-label="Close search">
                <CloseIcon size={14} />
              </button>
            </div>
            <input
              type="search"
              autoFocus
              className="library-search"
              style={{ maxWidth: '100%', marginBottom: 0 }}
              placeholder="Type a keyword…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {searchQuery.trim() && searchResults.length === 0 && (
                <p style={{ margin: 0, color: '#5a6779', fontSize: 12.5 }}>No matches found.</p>
              )}
              {searchResults.map((res, idx) => (
                <button
                  key={`${res.docId}-${res.page}-${idx}`}
                  type="button"
                  className="btn-secondary"
                  style={{ height: 'auto', padding: '8px 12px', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left' }}
                  onClick={() => {
                    void handleOpenDocument(res.docId);
                    setCurrentPage(res.page);
                    setModal('none');
                  }}
                >
                  <strong style={{ fontSize: 12.5 }}>{res.title} — Page {res.page}</strong>
                  <span style={{ fontSize: 11.5, color: '#5a6779' }}>{res.snippet}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {modal === 'export' && activeDoc && (
        <div className="modal-backdrop" onClick={() => setModal('none')}>
          <div className="modal-card" role="dialog" aria-modal="true" aria-label="Export backup" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Export notes &amp; annotations backup</h3>
              <button type="button" className="btn-secondary" style={{ height: 28, width: 28, padding: 0, justifyContent: 'center' }} onClick={() => setModal('none')} aria-label="Close export">
                <CloseIcon size={14} />
              </button>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: '#5a6779' }}>
              Downloads a local JSON backup for <strong>{activeDoc.title}</strong>.
              <br />
              <strong>Includes:</strong> typed notes, bookmarks, and vector annotations (PDF + notes canvas).
              <br />
              <strong>Excludes:</strong> the original PDF binary file itself (which is never modified).
            </p>
            {exportError && (
              <div className="error-banner" role="alert">
                {exportError}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                Restore backup
                <input
                  type="file"
                  accept="application/json,.json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleRestoreBackup(f);
                    e.target.value = '';
                  }}
                />
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn-secondary" onClick={() => setModal('none')}>Cancel</button>
                <button type="button" className="btn-primary" onClick={handleExportBackup}>Download JSON backup</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modal === 'settings' && (
        <div className="modal-backdrop" onClick={() => setModal('none')}>
          <div className="modal-card" role="dialog" aria-modal="true" aria-label="Settings and privacy" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Settings &amp; Local Privacy</h3>
              <button type="button" className="btn-secondary" style={{ height: 28, width: 28, padding: 0, justifyContent: 'center' }} onClick={() => setModal('none')} aria-label="Close settings">
                <CloseIcon size={14} />
              </button>
            </div>
            <div style={{ fontSize: 12.5, color: '#5a6779', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p style={{ margin: 0 }}>
                <strong>Local-first storage:</strong> All imported PDFs, notes, bookmarks, and annotations are stored locally in your browser (IndexedDB + localStorage). No accounts, cloud uploads, or analytics are used.
              </p>
              <p style={{ margin: 0 }}>
                <strong>Original files:</strong> Reading and annotating never alter the source PDF bytes.
              </p>
              <p style={{ margin: 0 }}>
                <strong>Windows desktop shell:</strong> Ready for Tauri 2 packaging once built on a Windows environment with Rust/Cargo and WebView2.
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn-primary" onClick={() => setModal('none')}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default App;
