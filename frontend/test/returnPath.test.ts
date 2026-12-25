import { describe, expect, it } from 'vitest';
import { forgetReturnPath, readReturnPath, rememberReturnPath, toInternalPath } from '../src/lib/returnPath.js';

function fakeStorage(entries: Record<string, string> = {}) {
  const data = new Map(Object.entries(entries));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

describe('toInternalPath', () => {
  it.each(['/join/abc123', '/contact/5/find-gift?event=7', '/groups/1'])('accepts the internal page %s', path => {
    expect(toInternalPath(path)).toBe(path);
  });

  it.each([
    'https://evil.com', 'https:evil.com', '//evil.com', '///evil.com', '/\\evil.com', '\\\\evil.com',
    '/.//evil.com', '/..//evil.com', '/x/..//evil.com', '/%2e//evil.com', '/\t/evil.com', '/\n//evil.com',
    ' //evil.com', 'javascript:alert(1)', '/ javascript:alert(1)', 'evil.com', 'join/abc', '',
  ])('rejects %j', path => {
    expect(toInternalPath(path)).toBeNull();
  });

  it('stays on this site when the address is only part of the path', () => {
    expect(toInternalPath('/https://evil.com')).toBe('/https://evil.com');
  });

  it.each(['/', '/?error=x', '/login', '/LOGIN/', '/setup?x=1', '/new-password'])(
    'does not return to %s, which is part of signing in', path => expect(toInternalPath(path)).toBeNull());

  it('drops the fragment, where Supabase puts tokens', () => {
    expect(toInternalPath('/groups#access_token=x')).toBe('/groups');
  });

  it.each([null, undefined, 5, {}, `/${'a'.repeat(3000)}`])('rejects a value that is not a usable path', value => {
    expect(toInternalPath(value)).toBeNull();
  });
});

describe('return path memory', () => {
  it('gives back the remembered page until it is forgotten', () => {
    const storage = fakeStorage();
    rememberReturnPath('/join/abc', null, storage);
    expect(readReturnPath('dana', storage)).toBe('/join/abc');
    expect(readReturnPath('dana', storage)).toBe('/join/abc');
    forgetReturnPath(storage);
    expect(readReturnPath('dana', storage)).toBe('/');
  });

  it('keeps the invite when the person then passes through the home page', () => {
    const storage = fakeStorage();
    rememberReturnPath('/join/abc', null, storage);
    rememberReturnPath('/', null, storage);
    expect(readReturnPath('dana', storage)).toBe('/join/abc');
  });

  it('returns a person to their own page after their session ended', () => {
    const storage = fakeStorage();
    rememberReturnPath('/contact/5', 'dana', storage);
    expect(readReturnPath('dana', storage)).toBe('/contact/5');
  });

  it('does not send the next person on the device to a page of the previous one', () => {
    const storage = fakeStorage();
    rememberReturnPath('/contact/5', 'dana', storage);
    expect(readReturnPath('noa', storage)).toBe('/');
  });

  it('expires after an hour', () => {
    const storage = fakeStorage();
    rememberReturnPath('/join/abc', null, storage, 0);
    expect(readReturnPath('dana', storage, 59 * 60_000)).toBe('/join/abc');
    expect(readReturnPath('dana', storage, 61 * 60_000)).toBe('/');
  });

  it.each(['not json', 'null', '{}', '{"path":"//evil.com","savedAt":1}', '{"path":5,"savedAt":1}'])(
    'falls back to the home page when the stored value is %s', raw => {
      expect(readReturnPath('dana', fakeStorage({ 'violella.returnPath': raw }), 1)).toBe('/');
    });
});
