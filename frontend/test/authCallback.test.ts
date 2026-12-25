import { describe, expect, it } from 'vitest';
import { readAuthCallback, resolveCallback } from '../src/lib/authCallback.js';

const SITE = 'https://site.example';

describe('readAuthCallback', () => {
  it('finds a successful return from Google', () => {
    expect(readAuthCallback(`${SITE}/login#access_token=t1&token_type=bearer`))
      .toEqual({ accessToken: 't1', isRecovery: false, error: null });
  });
  it('recognises a password reset link', () => {
    expect(readAuthCallback(`${SITE}/new-password#access_token=t1&type=recovery`)?.isRecovery).toBe(true);
  });
  it('recognises a reset link that fell back to the home page', () => {
    expect(readAuthCallback(`${SITE}/#access_token=t1&type=recovery`)?.isRecovery).toBe(true);
  });
  it('reads a cancel from the query', () => {
    expect(readAuthCallback(`${SITE}/login?error=access_denied`)?.error).toBe('cancelled');
  });
  it('reads an expired link from the fragment', () => {
    expect(readAuthCallback(`${SITE}/new-password#error=access_denied&error_code=otp_expired`)?.error).toBe('linkExpired');
  });
  it('ignores the error parameter of other pages', () => {
    expect(readAuthCallback(`${SITE}/approve-request?error=notfound`)).toBeNull();
  });
  it('ignores an ordinary address', () => {
    expect(readAuthCallback(`${SITE}/login`)).toBeNull();
  });
});

describe('resolveCallback', () => {
  const reset = { accessToken: 't1', isRecovery: true, error: null };

  it('opens password recovery for the session of the link', () => {
    expect(resolveCallback(reset, 't1')).toEqual({ recovery: true, error: null });
  });
  it('does not open recovery for an older session of the browser', () => {
    expect(resolveCallback(reset, 'older')).toEqual({ recovery: false, error: 'linkExpired' });
  });
  it('reports a return that produced no session', () => {
    expect(resolveCallback({ ...reset, isRecovery: false }, null)).toEqual({ recovery: false, error: 'unknown' });
  });
  it('passes on an error from the address', () => {
    expect(resolveCallback({ accessToken: null, isRecovery: false, error: 'cancelled' }, null).error).toBe('cancelled');
  });
  it('is quiet on an ordinary visit', () => {
    expect(resolveCallback(null, 't1')).toEqual({ recovery: false, error: null });
  });
});
