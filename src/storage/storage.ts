import type { StudyDocument } from '../types/models';
import type { StorageAdapter, UserPreferences } from './adapter';
import { WebStorageAdapter } from './webAdapter';

export type { StorageAdapter, UserPreferences };

/**
 * Active storage adapter instance.
 * Defaults to WebStorageAdapter (IndexedDB + localStorage).
 * In a future Tauri 2 Windows build, this factory can select a Rust/SQLite
 * adapter after running a one-time idempotent backup & migration.
 */
export const storageAdapter: StorageAdapter = new WebStorageAdapter();

export const savePdfBlob = (docId: string, bytes: Uint8Array): Promise<void> =>
  storageAdapter.savePdfBlob(docId, bytes);

export const loadPdfBlob = (docId: string): Promise<Uint8Array | null> =>
  storageAdapter.loadPdfBlob(docId);

export const deletePdfBlob = (docId: string): Promise<void> =>
  storageAdapter.deletePdfBlob(docId);

export const loadDocuments = (): StudyDocument[] =>
  storageAdapter.loadDocuments();

export const saveDocuments = (docs: StudyDocument[]): void =>
  storageAdapter.saveDocuments(docs);

export const loadPreferences = (): UserPreferences =>
  storageAdapter.loadPreferences();

export const savePreferences = (prefs: UserPreferences): void =>
  storageAdapter.savePreferences(prefs);
