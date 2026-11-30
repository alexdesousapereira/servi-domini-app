import type { StorageAdapter } from '../core/progress/save';

/** Armazenamento no navegador (PC). No Android/iOS será trocado por Capacitor Preferences (T010). */
export class LocalStorageAdapter implements StorageAdapter {
  async get(key: string): Promise<string | null> {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  async set(key: string, value: string): Promise<void> {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      console.warn('Não foi possível salvar o progresso:', err);
    }
  }

  async remove(key: string): Promise<void> {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignora */
    }
  }
}

/** Armazenamento em memória (fallback quando localStorage não existe). */
export class MemoryStorageAdapter implements StorageAdapter {
  private data = new Map<string, string>();
  async get(key: string) {
    return this.data.get(key) ?? null;
  }
  async set(key: string, value: string) {
    this.data.set(key, value);
  }
  async remove(key: string) {
    this.data.delete(key);
  }
}

export function createStorage(): StorageAdapter {
  try {
    const k = '__servi_domini_probe__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return new LocalStorageAdapter();
  } catch {
    return new MemoryStorageAdapter();
  }
}
