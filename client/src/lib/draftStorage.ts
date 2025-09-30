const DB_NAME = 'kiddies_drafts';
const DB_VERSION = 1;
const STORE_NAME = 'draft_images';

interface DraftImageRecord {
  draftKey: string;
  index: number;
  file: File;
}

class DraftStorage {
  private db: IDBDatabase | null = null;

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: ['draftKey', 'index'] });
          store.createIndex('draftKey', 'draftKey', { unique: false });
        }
      };
    });
  }

  async saveImages(draftKey: string, files: File[]): Promise<void> {
    const db = await this.getDB();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('draftKey');

    const clearRequest = index.getAllKeys(draftKey);
    
    clearRequest.onsuccess = () => {
      const keys = clearRequest.result;
      keys.forEach(key => store.delete(key));
      
      for (let i = 0; i < files.length; i++) {
        const record: DraftImageRecord = {
          draftKey,
          index: i,
          file: files[i]
        };
        store.put(record);
      }
    };

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async loadImages(draftKey: string): Promise<File[]> {
    const db = await this.getDB();
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('draftKey');

    return new Promise((resolve, reject) => {
      const request = index.getAll(draftKey);
      
      request.onsuccess = () => {
        const records = request.result as DraftImageRecord[];
        records.sort((a, b) => a.index - b.index);
        const files = records.map(r => r.file);
        resolve(files);
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  async clearImages(draftKey: string): Promise<void> {
    const db = await this.getDB();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('draftKey');

    return new Promise((resolve, reject) => {
      const request = index.getAllKeys(draftKey);
      
      request.onsuccess = () => {
        const keys = request.result;
        keys.forEach(key => store.delete(key));
        
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      };
      
      request.onerror = () => reject(request.error);
    });
  }
}

export const draftStorage = new DraftStorage();
