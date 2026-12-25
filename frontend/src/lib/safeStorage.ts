import { Logger } from './logger.js';

const logger = new Logger('storage');

export type SafeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * Browser storage that keeps working, in memory, when the browser blocks it.
 * With cookies blocked, even touching window.localStorage throws.
 */
export function createSafeStorage(open: () => SafeStorage): SafeStorage {
  const memory = new Map<string, string>();

  function attempt<T>(action: (storage: SafeStorage) => T, fallback: () => T): T {
    try {
      return action(open());
    } catch (err) {
      logger.debug('Browser storage is blocked, using memory', { reason: (err as Error).name });
      return fallback();
    }
  }

  return {
    getItem: key => attempt(s => s.getItem(key), () => memory.get(key) ?? null),
    setItem: (key, value) => attempt(s => s.setItem(key, value), () => { memory.set(key, value); }),
    removeItem: key => attempt(s => s.removeItem(key), () => { memory.delete(key); }),
  };
}

export const safeLocalStorage = createSafeStorage(() => window.localStorage);
export const safeSessionStorage = createSafeStorage(() => window.sessionStorage);
