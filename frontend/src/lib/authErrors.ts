// Sorts every way signing in can fail into the few cases a person can act on.
// The wording for each case is in authTexts.ts.

export type AuthErrorKind =
  | 'cancelled'
  | 'googleUnavailable'
  | 'googleEmailUnverified'
  | 'network'
  | 'linkExpired'
  | 'invalidCredentials'
  | 'emailNotConfirmed'
  | 'userExists'
  | 'signupClosed'
  | 'weakPassword'
  | 'samePassword'
  | 'sessionExpired'
  | 'rateLimited'
  | 'unknown';

const KIND_BY_CODE: Record<string, AuthErrorKind> = {
  provider_disabled: 'googleUnavailable',
  oauth_provider_not_supported: 'googleUnavailable',
  provider_email_needs_verification: 'googleEmailUnverified',
  otp_expired: 'linkExpired',
  invalid_credentials: 'invalidCredentials',
  email_not_confirmed: 'emailNotConfirmed',
  user_already_exists: 'userExists',
  email_exists: 'userExists',
  signup_disabled: 'signupClosed',
  weak_password: 'weakPassword',
  same_password: 'samePassword',
  session_not_found: 'sessionExpired',
  session_expired: 'sessionExpired',
  reauthentication_needed: 'sessionExpired',
  over_request_rate_limit: 'rateLimited',
  over_email_send_rate_limit: 'rateLimited',
  request_timeout: 'network',
};

const KIND_BY_NAME: Record<string, AuthErrorKind> = {
  AuthRetryableFetchError: 'network',
  AuthSessionMissingError: 'sessionExpired',
  TypeError: 'network', // what fetch throws when there is no connection
  TimeoutError: 'network',
};

/** For errors returned or thrown by Supabase calls. */
export function classifyAuthError(error: { code?: unknown; name?: unknown }): AuthErrorKind {
  return lookUp(KIND_BY_CODE, error.code) ?? lookUp(KIND_BY_NAME, error.name) ?? 'unknown';
}

/** For errors that come back in the address after Google or an emailed link. */
export function classifyCallbackError(error: string | null, code: string | null): AuthErrorKind {
  // An expired link also arrives as access_denied, so the code decides first.
  const byCode = lookUp(KIND_BY_CODE, code);
  if (byCode) return byCode;
  return error === 'access_denied' ? 'cancelled' : 'unknown';
}

function lookUp(table: Record<string, AuthErrorKind>, key: unknown): AuthErrorKind | undefined {
  return typeof key === 'string' && Object.prototype.hasOwnProperty.call(table, key) ? table[key] : undefined;
}
