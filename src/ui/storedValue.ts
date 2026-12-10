// Guarded browser-storage access for UI preferences (read-aloud plan,
// "Persistence"; application-and-ui.md §7.1). Preferences live under their own
// keys, outside the save envelope and the JSON export. A read failure falls
// back to the default and a write failure keeps the in-session choice, so
// callers never own their own try/catch. Nothing runs at import time.
import type { StorageAdapter } from '../storage/StorageAdapter';

export const storedValue = {
  read(storage: StorageAdapter, key: string, fallback: string): string {
    try {
      return storage.read(key) ?? fallback;
    } catch {
      return fallback;
    }
  },
  write(storage: StorageAdapter, key: string, value: string): void {
    try {
      storage.write(key, value);
    } catch {
      // The in-session choice stands when storage is unavailable.
    }
  },
};
