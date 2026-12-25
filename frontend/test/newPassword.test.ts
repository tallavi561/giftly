import { describe, expect, it, vi } from 'vitest';
import { saveNewPassword } from '../src/lib/newPassword.js';

type Listener = (event: string) => void;

function fakeAuth({ userId = 'dana' as string | null, sessionError = null as object | null, onUpdate = (_emit: Listener): object | null => null } = {}) {
  let listener: Listener = () => {};
  return {
    getSession: vi.fn(async () => ({ data: { session: userId ? { user: { id: userId } } : null }, error: sessionError })),
    updateUser: vi.fn(async () => ({ error: onUpdate(event => listener(event)) })),
    onAuthStateChange: (callback: Listener) => {
      listener = callback;
      return { data: { subscription: { unsubscribe: () => { listener = () => {}; } } } };
    },
    signOut: vi.fn(async () => ({ error: null })),
  };
}

const save = (auth: ReturnType<typeof fakeAuth>) => saveNewPassword('new-pass-1', 'dana', auth as never);

describe('saveNewPassword', () => {
  it('saves and stays signed in', async () => {
    const auth = fakeAuth();
    expect(await save(auth)).toBeNull();
    expect(auth.updateUser).toHaveBeenCalledWith({ password: 'new-pass-1' });
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it.each(['noa', null])('sends nothing when the signed-in user is now %s', async userId => {
    const auth = fakeAuth({ userId });
    expect(await save(auth)).toBe('sessionExpired');
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it('does not call a lost connection an expired session', async () => {
    const auth = fakeAuth({ userId: null, sessionError: { name: 'AuthRetryableFetchError' } });
    expect(await save(auth)).toBe('network');
  });

  it('ends the local session when the server already ended it', async () => {
    const auth = fakeAuth({ onUpdate: () => ({ name: 'AuthSessionMissingError' }) });
    expect(await save(auth)).toBe('sessionExpired');
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('stays signed in when only the password was refused', async () => {
    const auth = fakeAuth({ onUpdate: () => ({ code: 'weak_password' }) });
    expect(await save(auth)).toBe('weakPassword');
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it('ends the session again when another tab signed out while saving', async () => {
    const auth = fakeAuth({ onUpdate: emit => { emit('SIGNED_OUT'); return null; } });
    expect(await save(auth)).toBeNull();
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });
});
