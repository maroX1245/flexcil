import { COLOR_PALETTE } from '../constants/tools';
import type { RailTab, StudyDocument } from '../types/models';
import {
  BookmarkIcon,
  CloseIcon,
  LibraryIcon,
  PagesIcon,
} from './icons/ToolIcons';

interface LeftRailProps {
  activeTab: RailTab;
  onSelectTab: (tab: RailTab) => void;
  document: StudyDocument;
  currentPage: number;
  selectedColor: string;
  onSelectColor: (color: string) => void;
  onGoToPage: (page: number) => void;
  onToggleBookmark: (page: number) => void;
  onOpenLibrary: () => void;
}

export function LeftRail({
  activeTab,
  onSelectTab,
  document: doc,
  currentPage,
  selectedColor,
  onSelectColor,
  onGoToPage,
  onToggleBookmark,
  onOpenLibrary,
}: LeftRailProps) {
  const toggleTab = (tab: RailTab) => {
    onSelectTab(activeTab === tab ? 'none' : tab);
  };

  return (
    <>
      <nav className="left-rail" aria-label="Workspace utilities">
        <button
          type="button"
          className={`rail-btn ${activeTab === 'pages' ? 'active' : ''}`}
          aria-label="Pages navigation"
          aria-pressed={activeTab === 'pages'}
          title="Pages"
          onClick={() => toggleTab('pages')}
        >
          <PagesIcon />
        </button>
        <button
          type="button"
          className={`rail-btn ${activeTab === 'bookmarks' ? 'active' : ''}`}
          aria-label="Bookmarks"
          aria-pressed={activeTab === 'bookmarks'}
          title="Bookmarks"
          onClick={() => toggleTab('bookmarks')}
        >
          <BookmarkIcon />
        </button>
        <button
          type="button"
          className="rail-btn"
          aria-label="Document library"
          title="Document library"
          onClick={onOpenLibrary}
        >
          <LibraryIcon />
        </button>

        <div className="rail-quick-colors" aria-label="Quick ink colors">
          {COLOR_PALETTE.slice(0, 5).map((color) => {
            const selected = selectedColor.toLowerCase() === color.toLowerCase();
            return (
              <button
                key={color}
                type="button"
                className={`rail-swatch ${selected ? 'selected' : ''}`}
                style={{ backgroundColor: color }}
                aria-label={`Quick color ${color}`}
                aria-pressed={selected}
                onClick={() => onSelectColor(color)}
              />
            );
          })}
        </div>
      </nav>

      {activeTab !== 'none' && (
        <aside className="rail-drawer" aria-label={activeTab === 'pages' ? 'Page list' : 'Bookmarks'}>
          <div className="rail-drawer-header">
            <span>{activeTab === 'pages' ? `Pages (${doc.pageCount})` : 'Bookmarks'}</span>
            <button
              type="button"
              className="chrome-btn"
              style={{ height: 24, minWidth: 24, padding: 0 }}
              aria-label="Close panel"
              onClick={() => onSelectTab('none')}
            >
              <CloseIcon size={14} />
            </button>
          </div>
          <div className="rail-drawer-content">
            {activeTab === 'pages' &&
              Array.from({ length: doc.pageCount }, (_, i) => i + 1).map((pageNum) => {
                const hasNote = Boolean(doc.notes[pageNum]?.trim());
                const isBookmarked = doc.bookmarks.includes(pageNum);
                return (
                  <button
                    key={pageNum}
                    type="button"
                    className={`rail-item ${currentPage === pageNum ? 'active' : ''}`}
                    onClick={() => onGoToPage(pageNum)}
                  >
                    <span>Page {pageNum}</span>
                    <span style={{ fontSize: 10, color: '#9aa5b8' }}>
                      {hasNote ? 'Note ' : ''}
                      {isBookmarked ? '★' : ''}
                    </span>
                  </button>
                );
              })}

            {activeTab === 'bookmarks' && (
              <>
                <button
                  type="button"
                  className="rail-item"
                  style={{ borderColor: 'rgba(83,105,216,0.45)', marginBottom: 6 }}
                  onClick={() => onToggleBookmark(currentPage)}
                >
                  <span>
                    {doc.bookmarks.includes(currentPage)
                      ? `Remove bookmark (p. ${currentPage})`
                      : `Bookmark page ${currentPage}`}
                  </span>
                </button>
                {doc.bookmarks.length === 0 ? (
                  <div style={{ padding: 12, fontSize: 12, color: '#9aa5b8' }}>
                    No bookmarked pages yet.
                  </div>
                ) : (
                  [...doc.bookmarks]
                    .sort((a, b) => a - b)
                    .map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        className={`rail-item ${currentPage === pageNum ? 'active' : ''}`}
                        onClick={() => onGoToPage(pageNum)}
                      >
                        <span>Page {pageNum}</span>
                        <span>★</span>
                      </button>
                    ))
                )}
              </>
            )}
          </div>
        </aside>
      )}
    </>
  );
}
