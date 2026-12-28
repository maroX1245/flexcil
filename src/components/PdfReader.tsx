import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import type { Stroke, ToolId, ToolSettings } from '../types/models';
import { ChevronLeftIcon, ChevronRightIcon, ZoomInIcon, ZoomOutIcon } from './icons/ToolIcons';
import { StrokeSurface } from './StrokeSurface';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface PdfReaderProps {
  pdfBytes: Uint8Array | null;
  currentPage: number;
  pageCount: number;
  strokes: Stroke[];
  activeTool: ToolId;
  toolSettings: ToolSettings;
  onPageChange: (page: number) => void;
  onDocumentLoaded: (numPages: number) => void;
  onAddStroke: (stroke: Stroke) => void;
  onEraseStroke: (strokeId: string) => void;
  onMoveStrokes: (ids: string[], dx: number, dy: number) => void;
}

export function PdfReader({
  pdfBytes,
  currentPage,
  pageCount,
  strokes,
  activeTool,
  toolSettings,
  onPageChange,
  onDocumentLoaded,
  onAddStroke,
  onEraseStroke,
  onMoveStrokes,
}: PdfReaderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [pageSize, setPageSize] = useState({ width: 612, height: 792 });

  // Load PDF document from bytes
  useEffect(() => {
    if (!pdfBytes) {
      setPdfDoc(null);
      setError('PDF binary could not be found in local storage. Try re-importing the file.');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const copy = pdfBytes.slice();
    const loadingTask = pdfjsLib.getDocument({ data: copy });
    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          void doc.destroy();
          return;
        }
        setPdfDoc(doc);
        onDocumentLoaded(doc.numPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Unable to parse PDF file.';
        setError(`Could not open PDF: ${msg}`);
        setLoading(false);
      });

    return () => {
      cancelled = true;
      void loadingTask.destroy();
    };
  }, [pdfBytes]);

  // Render active page
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    const clampedPage = Math.max(1, Math.min(pdfDoc.numPages, currentPage));
    let cancelled = false;

    if (renderTaskRef.current) {
      renderTaskRef.current.cancel();
      renderTaskRef.current = null;
    }

    pdfDoc
      .getPage(clampedPage)
      .then((page) => {
        if (cancelled || !canvasRef.current) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: zoom });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        setPageSize({ width: Math.floor(viewport.width), height: Math.floor(viewport.height) });

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const task = page.render({ canvasContext: ctx, viewport });
        renderTaskRef.current = task;

        return task.promise;
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err && typeof err === 'object' && 'name' in err && err.name === 'RenderingCancelledException') {
          return;
        }
        const msg = err instanceof Error ? err.message : 'Failed to render page.';
        setError(`Page render error: ${msg}`);
      });

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [pdfDoc, currentPage, zoom]);

  const isDrawingMode =
    activeTool !== 'select' && activeTool !== 'text' && activeTool !== 'image';

  const totalPages = pdfDoc?.numPages ?? pageCount;

  return (
    <section className="pane pdf-pane" aria-label="PDF document reader">
      <div className="pdf-scroll">
        {loading && (
          <div style={{ padding: 40, color: '#5a6779', fontWeight: 500 }}>
            Loading PDF document…
          </div>
        )}
        {error && (
          <div className="error-banner" role="alert" style={{ maxWidth: 460 }}>
            {error}
          </div>
        )}
        {!loading && !error && (
          <div
            className="pdf-page-wrapper"
            style={{ width: pageSize.width, height: pageSize.height }}
          >
            <canvas ref={canvasRef} aria-label={`PDF page ${currentPage}`} />
            <StrokeSurface
              className="pdf-annotation-overlay"
              strokes={strokes}
              activeTool={activeTool}
              toolSettings={toolSettings}
              interactive={isDrawingMode}
              onAddStroke={onAddStroke}
              onEraseStroke={onEraseStroke}
              onMoveStrokes={onMoveStrokes}
            />
          </div>
        )}
      </div>

      {/* Floating Page & Zoom Pill */}
      <div className="floating-page-bar" role="group" aria-label="Page navigation and zoom">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          title="Previous page"
        >
          <ChevronLeftIcon />
        </button>
        <span className="page-readout" aria-live="polite">
          {currentPage} / {totalPages || 1}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages || 1, currentPage + 1))}
          disabled={currentPage >= (totalPages || 1)}
          aria-label="Next page"
          title="Next page"
        >
          <ChevronRightIcon />
        </button>
        <span className="chrome-divider" style={{ height: 14, margin: '0 4px' }} aria-hidden="true" />
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
          aria-label="Zoom out"
          title="Zoom out"
        >
          <ZoomOutIcon />
        </button>
        <button
          type="button"
          className="page-readout"
          style={{ width: 'auto', borderRadius: 6, padding: '0 6px' }}
          title="Reset zoom to 100%"
          aria-label="Reset zoom to 100%"
          onClick={() => setZoom(1.0)}
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
          aria-label="Zoom in"
          title="Zoom in"
        >
          <ZoomInIcon />
        </button>
      </div>
    </section>
  );
}
