import type { StudyDocument } from '../types/models';

export interface UserPreferences {
  splitRatio: number; // 0.2 .. 0.8
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  splitRatio: 0.48,
};

/**
 * Storage boundary isolating UI components from the underlying persistence engine.
 * Currently backed by WebStorageAdapter (IndexedDB for PDF binaries + localStorage
 * for metadata, notes, bookmarks, annotations, and preferences).
 *
 * On Windows desktop builds (Tauri 2), a Rust/SQLite adapter can implement this
 * same interface behind narrow Tauri commands with a one-time, idempotent migration.
 */
export interface StorageAdapter {
  readonly kind: 'web' | 'tauri-sqlite';
  loadDocuments(): StudyDocument[];
  saveDocuments(docs: StudyDocument[]): void;
  loadPreferences(): UserPreferences;
  savePreferences(prefs: UserPreferences): void;
  savePdfBlob(docId: string, bytes: Uint8Array): Promise<void>;
  loadPdfBlob(docId: string): Promise<Uint8Array | null>;
  deletePdfBlob(docId: string): Promise<void>;
}
