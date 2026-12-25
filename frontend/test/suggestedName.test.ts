import { describe, expect, it } from 'vitest';
import { suggestDisplayName } from '../src/lib/suggestedName.js';

describe('suggestDisplayName', () => {
  it('uses the full name', () => {
    expect(suggestDisplayName({ user_metadata: { full_name: 'דנה כהן', name: 'Dana' } })).toBe('דנה כהן');
  });
  it('falls back to the short name', () => {
    expect(suggestDisplayName({ user_metadata: { full_name: '  ', name: ' Dana   Cohen ' } })).toBe('Dana Cohen');
  });
  it('is empty for someone who signed up with a password', () => {
    expect(suggestDisplayName({ user_metadata: {} })).toBe('');
  });
  it('is empty without a user', () => {
    expect(suggestDisplayName(null)).toBe('');
  });
  it('ignores a name that is not text', () => {
    expect(suggestDisplayName({ user_metadata: { full_name: { first: 'x' } } })).toBe('');
  });
  it('shortens an extreme name', () => {
    expect(suggestDisplayName({ user_metadata: { name: 'a'.repeat(500) } })).toHaveLength(80);
  });
});
