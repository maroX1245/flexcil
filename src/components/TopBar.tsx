import { APP_CONFIG } from '../constants/tools';
import type { LayoutMode, SaveStatus } from '../types/models';
import {
  BackIcon,
  ExportIcon,
  NotesOnlyIcon,
  PdfOnlyIcon,
  RedoIcon,
  SearchIcon,
  SettingsIcon,
  SplitIcon,
  UndoIcon,
} from './icons/ToolIcons';

interface TopBarProps {
  inWorkspace: boolean;
  documentTitle?: string;
  layoutMode: LayoutMode;
  canUndo: boolean;
  canRedo: boolean;
  saveStatus: SaveStatus;
  onBackToLibrary: () => void;
  onLayoutChange: (mode: LayoutMode) => void;
  onUndo: () => void;
  onRedo: () => void;
  onOpenSearch: () => void;
  onOpenExport: () => void;
  onOpenSettings: () => void;
}

export function TopBar({
  inWorkspace,
  documentTitle,
  layoutMode,
  canUndo,
  canRedo,
  saveStatus,
  onBackToLibrary,
  onLayoutChange,
  onUndo,
  onRedo,
  onOpenSearch,
  onOpenExport,
  onOpenSettings,
}: TopBarProps) {
  return (
    <header className="top-bar" role="banner">
      <div className="top-bar-group">
        {inWorkspace && (
          <button
            type="button"
            className="chrome-btn"
            onClick={onBackToLibrary}
            aria-label="Back to library"
            title="Back to library"
          >
            <BackIcon />
          </button>
        )}
        <div className="brand-mark">
          <span>{APP_CONFIG.displayName.toUpperCase()}</span>
          <span className="brand-sub">{APP_CONFIG.subtitle}</span>
        </div>
        {inWorkspace && documentTitle && (
          <>
            <span className="chrome-divider" aria-hidden="true" />
            <span className="doc-title-bar" title={documentTitle}>
              {documentTitle}
            </span>
          </>
        )}
      </div>

      <div className="top-bar-group">
        {inWorkspace && (
          <>
            <div role="group" aria-label="Workspace layout" style={{ display: 'flex', gap: 2 }}>
              <button
                type="button"
                className={`chrome-btn ${layoutMode === 'notes' ? 'active' : ''}`}
                onClick={() => onLayoutChange('notes')}
                aria-label="Notes only"
                aria-pressed={layoutMode === 'notes'}
                title="Notes only"
              >
                <NotesOnlyIcon />
              </button>
              <button
                type="button"
                className={`chrome-btn ${layoutMode === 'split' ? 'active' : ''}`}
                onClick={() => onLayoutChange('split')}
                aria-label="Split view"
                aria-pressed={layoutMode === 'split'}
                title="Split view (Notes + PDF)"
              >
                <SplitIcon />
              </button>
              <button
                type="button"
                className={`chrome-btn ${layoutMode === 'pdf' ? 'active' : ''}`}
                onClick={() => onLayoutChange('pdf')}
                aria-label="PDF only"
                aria-pressed={layoutMode === 'pdf'}
                title="PDF only"
              >
                <PdfOnlyIcon />
              </button>
            </div>

            <span className="chrome-divider" aria-hidden="true" />

            <button
              type="button"
              className="chrome-btn"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
            >
              <UndoIcon />
            </button>
            <button
              type="button"
              className="chrome-btn"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo"
              title="Redo (Ctrl+Y)"
            >
              <RedoIcon />
            </button>

            <span className="chrome-divider" aria-hidden="true" />

            <span
              className={`save-badge ${saveStatus}`}
              role="status"
              aria-live="polite"
            >
              {saveStatus === 'saved' && 'Saved'}
              {saveStatus === 'saving' && 'Saving…'}
              {saveStatus === 'error' && 'Could not save'}
            </span>
          </>
        )}

        <button
          type="button"
          className="chrome-btn"
          onClick={onOpenSearch}
          aria-label="Search library and notes"
          title="Search (Ctrl+F)"
        >
          <SearchIcon />
        </button>

        {inWorkspace && (
          <button
            type="button"
            className="chrome-btn"
            onClick={onOpenExport}
            aria-label="Export backup"
            title="Export notes & annotations backup"
          >
            <ExportIcon />
          </button>
        )}

        <button
          type="button"
          className="chrome-btn"
          onClick={onOpenSettings}
          aria-label="Settings and data info"
          title="Settings & privacy info"
        >
          <SettingsIcon />
        </button>
      </div>
    </header>
  );
}
