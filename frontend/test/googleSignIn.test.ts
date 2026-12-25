import { describe, expect, it, vi } from 'vitest';
import { startGoogleSignIn, type GoogleSignInDeps } from '../src/lib/googleSignIn.js';

const RETURN_TO = 'https://site.example/login';

function deps(over: Partial<GoogleSignInDeps> = {}) {
  return {
    auth: { signInWithOAuth: vi.fn(async () => ({ data: { provider: 'google', url: 'https://auth.example/go' }, error: null })) },
    supabaseUrl: 'https://auth.example',
    anonKey: 'anon',
    fetch: vi.fn(async () => Response.json({ external: { google: true } })),
    goTo: vi.fn(),
    ...over,
  } as unknown as GoogleSignInDeps;
}

describe('startGoogleSignIn', () => {
  it('leaves for Google and asks to come back to the login page', async () => {
    const d = deps();
    expect(await startGoogleSignIn(RETURN_TO, d)).toBeNull();
    expect(d.goTo).toHaveBeenCalledWith('https://auth.example/go');
    expect(d.auth.signInWithOAuth).toHaveBeenCalledWith(expect.objectContaining({
      provider: 'google', options: expect.objectContaining({ redirectTo: RETURN_TO }),
    }));
  });
  it('stays on the site when the provider is disabled', async () => {
    const d = deps({ fetch: async () => Response.json({ external: { google: false } }) });
    expect(await startGoogleSignIn(RETURN_TO, d)).toBe('googleUnavailable');
    expect(d.goTo).not.toHaveBeenCalled();
  });
  it('stays on the site without a connection', async () => {
    const d = deps({ fetch: async () => { throw new TypeError('Failed to fetch'); } });
    expect(await startGoogleSignIn(RETURN_TO, d)).toBe('network');
    expect(d.goTo).not.toHaveBeenCalled();
  });
  it.each([500, 200])('continues when the check answers %i without a clear result', async status => {
    const d = deps({ fetch: async () => new Response('<html>', { status }) });
    expect(await startGoogleSignIn(RETURN_TO, d)).toBeNull();
    expect(d.goTo).toHaveBeenCalled();
  });
});
