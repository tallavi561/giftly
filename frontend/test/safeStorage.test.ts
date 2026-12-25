import { describe, expect, it } from 'vitest';
import { createSafeStorage } from '../src/lib/safeStorage.js';

describe('createSafeStorage', () => {
  it('keeps values in memory when the browser blocks storage', () => {
    const storage = createSafeStorage(() => { throw new DOMException('denied', 'SecurityError'); });
    storage.setItem('key', 'value');
    expect(storage.getItem('key')).toBe('value');
    storage.removeItem('key');
    expect(storage.getItem('key')).toBeNull();
  });
});
