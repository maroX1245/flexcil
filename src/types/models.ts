export type ToolId =
  | 'select'
  | 'fountain'
  | 'ballpoint'
  | 'pencil'
  | 'brush'
  | 'highlighter'
  | 'laser'
  | 'eraser'
  | 'lasso'
  | 'text'
  | 'shape'
  | 'image';

export type LayoutMode = 'split' | 'notes' | 'pdf';

export type SaveStatus = 'saved' | 'saving' | 'error';

export type RailTab = 'none' | 'pages' | 'bookmarks' | 'library';

export interface StrokePoint {
  x: number; // Normalized 0..1 relative to surface width
  y: number; // Normalized 0..1 relative to surface height
  pressure?: number;
  t?: number;
}

export interface Stroke {
  id: string;
  tool: Exclude<ToolId, 'select' | 'laser' | 'eraser' | 'lasso' | 'image'>;
  color: string;
  size: number;
  opacity: number;
  points: StrokePoint[];
  createdAt: number;
  text?: string;
}

export interface StudyDocument {
  id: string;
  title: string;
  fileName: string;
  pageCount: number;
  addedAt: number;
  lastOpenedAt: number;
  lastPage: number;
  bookmarks: number[];
  isSample?: boolean;
  /** Per-page typed notes keyed by 1-based page number */
  notes: Record<number, string>;
  /** Per-page annotations on the PDF page keyed by 1-based page number */
  pdfStrokes: Record<number, Stroke[]>;
  /** Per-page freehand strokes on the adjacent notes canvas keyed by 1-based page number */
  noteStrokes: Record<number, Stroke[]>;
}

export interface ToolSettings {
  color: string;
  size: number;
  opacity: number;
}

export interface ToolDefinition {
  id: ToolId;
  label: string;
  accessibleName: string;
  tooltip: string;
  supportsColor: boolean;
  supportsSize: boolean;
  supportsOpacity: boolean;
  defaultSize: number;
  defaultOpacity: number;
  implemented: boolean;
}
