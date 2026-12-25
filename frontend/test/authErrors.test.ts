import { describe, expect, it } from 'vitest';
import { classifyAuthError, classifyCallbackError } from '../src/lib/authErrors.js';

describe('classifyAuthError', () => {
  it.each([
    [{ code: 'invalid_credentials' }, 'invalidCredentials'],
    [{ code: 'weak_password', name: 'AuthWeakPasswordError' }, 'weakPassword'],
    [{ code: 'same_password' }, 'samePassword'],
    [{ code: 'provider_disabled' }, 'googleUnavailable'],
    [{ code: 'over_email_send_rate_limit' }, 'rateLimited'],
    [{ name: 'AuthRetryableFetchError' }, 'network'],
    [new TypeError('Failed to fetch'), 'network'],
    [new DOMException('slow', 'TimeoutError'), 'network'],
    [{ name: 'AuthSessionMissingError' }, 'sessionExpired'],
    [{ code: 'something_new' }, 'unknown'],
    [{ code: 'constructor' }, 'unknown'],
    [{}, 'unknown'],
  ])('sorts %j as %s', (error, kind) => {
    expect(classifyAuthError(error)).toBe(kind);
  });
});

describe('classifyCallbackError', () => {
  it('reads a refusal at Google as a cancel', () => {
    expect(classifyCallbackError('access_denied', null)).toBe('cancelled');
  });
  it('reads an expired emailed link as expired, although it is also access_denied', () => {
    expect(classifyCallbackError('access_denied', 'otp_expired')).toBe('linkExpired');
  });
  it('reads a closed signup as closed', () => {
    expect(classifyCallbackError('access_denied', 'signup_disabled')).toBe('signupClosed');
  });
  it('does not call a server failure a cancel', () => {
    expect(classifyCallbackError('server_error', 'unexpected_failure')).toBe('unknown');
  });
});
