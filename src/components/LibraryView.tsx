import { useRef, useState } from 'react';
import type { StudyDocument } from '../types/models';
import { PlusIcon, TrashIcon } from './icons/ToolIcons';

interface LibraryViewProps {
  documents: StudyDocument[];
  errorMessage: string | null;
  onImportPdf: (file: File) => void;
  onLoadSamplePdf: () => void;
  onOpenDocument: (docId: string) => void;
  onDeleteDocument: (docId: string) => void;
}

export function LibraryView({
  documents,
  errorMessage,
  onImportPdf,
  onLoadSamplePdf,
  onOpenDocument,
  onDeleteDocument,
}: LibraryViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');

  const filtered = documents.filter((doc) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    if (doc.title.toLowerCase().includes(q)) return true;
    return Object.values(doc.notes).some((n) => n.toLowerCase().includes(q));
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportPdf(file);
    }
    e.target.value = '';
  };

  return (
    <main className="library-view">
      <div className="library-container">
        <div className="library-header">
          <div>
            <h1 className="library-title">Your Study Library</h1>
            <p className="library-subtitle">
              Local-first PDF reading, annotations, and page-linked notes. Source PDFs stay unmodified.
            </p>
          </div>
          <div className="library-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="btn-secondary"
              onClick={onLoadSamplePdf}
            >
              Open sample PDF
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => fileInputRef.current?.click()}
            >
              <PlusIcon size={15} />
              Import PDF
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="error-banner" role="alert" style={{ marginBottom: 16 }}>
            {errorMessage}
          </div>
        )}

        {documents.length > 0 && (
          <input
            type="search"
            className="library-search"
            placeholder="Search titles or notes…"
            aria-label="Search library titles or notes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}

        {documents.length === 0 ? (
          <div className="empty-state">
            <h2>No documents yet</h2>
            <p>
              Import a local PDF from your computer, or open the built-in synthetic Biology sample to explore split-screen notes, ink tools, and annotations right away.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => fileInputRef.current?.click()}
              >
                <PlusIcon size={15} />
                Import local PDF
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={onLoadSamplePdf}
              >
                Try sample PDF
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <h2>No matches found</h2>
            <p>No documents or notes matched &ldquo;{query}&rdquo;.</p>
          </div>
        ) : (
          <div className="doc-grid">
            {filtered.map((doc) => {
              const noteCount = Object.values(doc.notes).filter((n) => n.trim().length > 0).length;
              return (
                <article key={doc.id} className="doc-card">
                  <div>
                    <h3 className="doc-card-title" title={doc.title}>
                      {doc.title}
                    </h3>
                    <div className="doc-card-meta">
                      {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'} · {noteCount}{' '}
                      {noteCount === 1 ? 'note page' : 'note pages'}
                    </div>
                  </div>
                  <div className="doc-card-meta">
                    Last opened {new Date(doc.lastOpenedAt).toLocaleDateString()}
                  </div>
                  <div className="doc-card-footer">
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ height: 30, fontSize: 12, padding: '0 12px' }}
                      onClick={() => onOpenDocument(doc.id)}
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ height: 30, width: 30, padding: 0, justifyContent: 'center' }}
                      aria-label={`Delete ${doc.title}`}
                      title="Remove from library"
                      onClick={() => onDeleteDocument(doc.id)}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
