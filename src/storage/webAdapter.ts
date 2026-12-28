import { APP_CONFIG } from '../constants/tools';
import type { StudyDocument } from '../types/models';
import { DEFAULT_PREFERENCES, type StorageAdapter, type UserPreferences } from './adapter';

const DOCS_KEY = `${APP_CONFIG.storageKeyPrefix}:docs`;
const PREFS_KEY = `${APP_CONFIG.storageKeyPrefix}:prefs`;
const DB_NAME = `${APP_CONFIG.storageKeyPrefix}-blobs`;
const STORE_NAME = 'pdfs';

function openBlobDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open local PDF storage'));
  });
}

export class WebStorageAdapter implements StorageAdapter {
  readonly kind = 'web' as const;

  loadDocuments(): StudyDocument[] {
    try {
      const raw = localStorage.getItem(DOCS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as StudyDocument[]) : [];
    } catch {
      return [];
    }
  }

  saveDocuments(docs: StudyDocument[]): void {
    localStorage.setItem(DOCS_KEY, JSON.stringify(docs));
  }

  loadPreferences(): UserPreferences {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return DEFAULT_PREFERENCES;
      const parsed = JSON.parse(raw) as Partial<UserPreferences>;
      const ratio =
        typeof parsed.splitRatio === 'number' && parsed.splitRatio >= 0.2 && parsed.splitRatio <= 0.8
          ? parsed.splitRatio
          : DEFAULT_PREFERENCES.splitRatio;
      return { splitRatio: ratio };
    } catch {
      return DEFAULT_PREFERENCES;
    }
  }

  savePreferences(prefs: UserPreferences): void {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Non-fatal preference persistence failure
    }
  }

  async savePdfBlob(docId: string, bytes: Uint8Array): Promise<void> {
    const db = await openBlobDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(bytes, docId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed to save PDF binary'));
      };
    });
  }

  async loadPdfBlob(docId: string): Promise<Uint8Array | null> {
    const db = await openBlobDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(docId);
      req.onsuccess = () => {
        db.close();
        const result = req.result;
        if (result instanceof Uint8Array) resolve(result);
        else if (result instanceof ArrayBuffer) resolve(new Uint8Array(result));
        else resolve(null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error ?? new Error('Failed to load PDF binary'));
      };
    });
  }

  async deletePdfBlob(docId: string): Promise<void> {
    const db = await openBlobDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(docId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed to delete PDF binary'));
      };
    });
  }
}
