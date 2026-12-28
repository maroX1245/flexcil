import type { Stroke, ToolId, ToolSettings } from '../types/models';
import { StrokeSurface } from './StrokeSurface';

interface NotesCanvasProps {
  documentTitle: string;
  currentPage: number;
  noteText: string;
  strokes: Stroke[];
  activeTool: ToolId;
  toolSettings: ToolSettings;
  onChangeNoteText: (text: string) => void;
  onAddStroke: (stroke: Stroke) => void;
  onEraseStroke: (strokeId: string) => void;
  onMoveStrokes: (ids: string[], dx: number, dy: number) => void;
}

export function NotesCanvas({
  documentTitle,
  currentPage,
  noteText,
  strokes,
  activeTool,
  toolSettings,
  onChangeNoteText,
  onAddStroke,
  onEraseStroke,
  onMoveStrokes,
}: NotesCanvasProps) {
  const isDrawingMode =
    activeTool !== 'select' && activeTool !== 'text' && activeTool !== 'image';

  return (
    <section className="pane notes-pane" aria-label="Study notes canvas">
      <div className="pane-meta-header">
        <span className="pane-meta-title" title={documentTitle}>Notes / {documentTitle}</span>
        <span className="pane-meta-page">Page {currentPage}</span>
      </div>
      <div className="notes-stage">
        <textarea
          className="notes-text-editor"
          aria-label={`Typed notes for page ${currentPage}`}
          placeholder={`Write notes linked to page ${currentPage}…\n\nSwitch to Fountain, Ballpoint, Pencil, Brush, Highlight, Shape, or Laser in the top tool shelf to draw right on this grid.`}
          value={noteText}
          onChange={(e) => onChangeNoteText(e.target.value)}
          style={{
            pointerEvents: isDrawingMode ? 'none' : 'auto',
          }}
        />
        <StrokeSurface
          className="notes-canvas-layer"
          strokes={strokes}
          activeTool={activeTool}
          toolSettings={toolSettings}
          interactive={isDrawingMode}
          onAddStroke={onAddStroke}
          onEraseStroke={onEraseStroke}
          onMoveStrokes={onMoveStrokes}
        />
      </div>
    </section>
  );
}
