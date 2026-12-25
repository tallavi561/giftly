import { describe, expect, it } from 'vitest';
import { landingFor, readAuthCallback, resolveCallback } from '../src/lib/authCallback.js';

const SITE = 'https://site.example';
const TOKEN = `header.${Buffer.from(JSON.stringify({ sub: 'dana', name: 'דנה' })).toString('base64url')}.signature`;

describe('readAuthCallback', () => {
  it('finds a successful return from Google', () => {
    expect(readAuthCallback(`${SITE}/login#access_token=${TOKEN}&token_type=bearer`))
      .toEqual({ userId: 'dana', isRecovery: false, error: null });
  });
  it('recognises a password reset link', () => {
    expect(readAuthCallback(`${SITE}/new-password#access_token=${TOKEN}&type=recovery`)?.isRecovery).toBe(true);
  });
  it('recognises a reset link that fell back to the home page', () => {
    expect(readAuthCallback(`${SITE}/#access_token=${TOKEN}&type=recovery`)?.isRecovery).toBe(true);
  });
  it('reads a cancel from the query', () => {
    expect(readAuthCallback(`${SITE}/login?error=access_denied`)?.error).toBe('cancelled');
  });
  it('reads an expired link from the fragment', () => {
    expect(readAuthCallback(`${SITE}/new-password#error=access_denied&error_code=otp_expired`)?.error).toBe('linkExpired');
  });
  it('treats an error on the new password screen as a failed reset link', () => {
    expect(readAuthCallback(`${SITE}/new-password#error=access_denied&error_code=otp_expired`)?.isRecovery).toBe(true);
  });
  it('does not trust a damaged token', () => {
    expect(readAuthCallback(`${SITE}/login#access_token=broken`)?.userId).toBeNull();
  });
  it('ignores the error parameter of other pages', () => {
    expect(readAuthCallback(`${SITE}/approve-request?error=notfound`)).toBeNull();
  });
  it('ignores an ordinary address', () => {
    expect(readAuthCallback(`${SITE}/login`)).toBeNull();
  });
});

const reset = { userId: 'dana', isRecovery: true, error: null };
const google = { userId: 'dana', isRecovery: false, error: null };

describe('resolveCallback', () => {
  it('opens password recovery for the person the link belongs to', () => {
    expect(resolveCallback(reset, 'dana', null)).toEqual({ recovery: true, error: null });
  });
  it('does not open recovery when someone else is signed in', () => {
    expect(resolveCallback(reset, 'noa', null)).toEqual({ recovery: false, error: 'linkExpired' });
  });
  it('does not open recovery when the link itself failed but its owner was already signed in', () => {
    expect(resolveCallback(reset, 'dana', 'unknown').recovery).toBe(false);
  });
  it('tells a lost connection from an expired link', () => {
    expect(resolveCallback(reset, null, 'network')).toEqual({ recovery: false, error: 'network' });
  });
  it('reports a return that produced no session', () => {
    expect(resolveCallback(google, null, null)).toEqual({ recovery: false, error: 'unknown' });
  });
  it('passes on an error from the address', () => {
    expect(resolveCallback({ userId: null, isRecovery: false, error: 'cancelled' }, null, null).error).toBe('cancelled');
  });
});

describe('landingFor', () => {
  it('continues a reset link on the new password screen', () => {
    expect(landingFor(reset, { recovery: true, error: null }, '#x')).toEqual({ pathname: '/new-password', hash: '' });
  });
  it('continues a sign-in on the login screen, which leads on to the requested page', () => {
    expect(landingFor(google, { recovery: false, error: null }, '#x')).toEqual({ pathname: '/login', hash: '' });
  });
  it('keeps the link in the address when there was no connection, so that a refresh can retry', () => {
    expect(landingFor(reset, { recovery: false, error: 'network' }, '#x').hash).toBe('#x');
  });
});
