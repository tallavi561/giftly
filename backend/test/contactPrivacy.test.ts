import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { startApp } from './helpers.js';

const { target, serverWrite, userWrite } = vi.hoisted(() => ({
  target: { privacy_level: 'public', privacy_password_hash: null as string | null, email: 't@example.com', display_name: 'T' },
  serverWrite: vi.fn(), userWrite: vi.fn(),
}));

function client(write: (table: string, row: object) => void) {
  return {
    from: (table: string) => {
      const query: any = {
        select: () => query, eq: () => query,
        single: async () => ({ data: table === 'user_profiles' ? target : { id: 'new' }, error: null }),
        insert: (row: object) => { write(table, row); return query; },
        upsert: (row: object) => { write(table, row); return query; },
      };
      return query;
    },
  };
}

vi.mock('../src/lib/supabase.js', () => ({ supabase: client(serverWrite), supabaseForUser: () => client(userWrite) }));
vi.mock('../src/middleware/auth.js', () => ({
  requireAuth: (req: any, _res: unknown, next: () => void) => {
    req.user = { id: 'me', email: 'me@example.com' }; req.token = 't'; next();
  },
}));
vi.mock('../src/services/email.js', () => ({ sendContactRequestEmail: vi.fn() }));

const { default: contacts, hashPassword } = await import('../src/routes/contacts.js');
const { default: userProfile } = await import('../src/routes/userProfile.js');

let contactsApp: Awaited<ReturnType<typeof startApp>>;
let profileApp: Awaited<ReturnType<typeof startApp>>;
beforeAll(async () => {
  contactsApp = await startApp('/contacts', contacts);
  profileApp = await startApp('/profile', userProfile);
});
afterAll(() => { contactsApp.close(); profileApp.close(); });
beforeEach(() => { serverWrite.mockClear(); userWrite.mockClear(); });

const post = (url: string, body: object) => fetch(url, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});
const addLinked = (extra: object = {}) => post(contactsApp.url, { name: 'T', linked_user_id: 'target', ...extra });
const linkedContact = expect.objectContaining({ owner_id: 'me', linked_user_id: 'target' });

describe('adding a registered user as a contact', () => {
  it('links to a public user immediately', async () => {
    target.privacy_level = 'public';
    expect((await addLinked()).status).toBe(201);
    expect(serverWrite).toHaveBeenCalledWith('contacts', linkedContact);
  });

  it('only sends a request when the user asks for approval', async () => {
    target.privacy_level = 'approval';
    expect((await addLinked()).status).toBe(202);
    expect(serverWrite.mock.calls.map(([table]) => table)).toEqual(['contact_requests']);
  });

  it.each([undefined, 'wrong'])('refuses access code %s', async privacy_password => {
    Object.assign(target, { privacy_level: 'password', privacy_password_hash: hashPassword('right') });
    expect((await addLinked({ privacy_password })).status).toBe(403);
    expect(serverWrite).not.toHaveBeenCalled();
  });

  it('links with the correct access code', async () => {
    Object.assign(target, { privacy_level: 'password', privacy_password_hash: hashPassword('right') });
    expect((await addLinked({ privacy_password: 'right' })).status).toBe(201);
    expect(serverWrite).toHaveBeenCalledWith('contacts', linkedContact);
  });
});

it('always creates a contact for the signed-in user', async () => {
  await post(contactsApp.url, { name: 'X', owner_id: 'someone-else' });
  expect(serverWrite).toHaveBeenCalledWith('contacts', expect.objectContaining({ owner_id: 'me', linked_user_id: null }));
  expect(userWrite).not.toHaveBeenCalled();
});

describe('user profile', () => {
  it('takes the id and email from the signed-in account', async () => {
    await post(profileApp.url, { display_name: 'Me', nickname: 'me', email: 'other@example.com', user_id: 'other' });
    expect(serverWrite).toHaveBeenCalledWith('user_profiles', expect.objectContaining({ user_id: 'me', email: 'me@example.com' }));
    expect(userWrite).not.toHaveBeenCalled();
  });

  it.each(['?q=a', '', '?q=ab&q=cd'])('rejects search "%s"', async query => {
    expect((await fetch(`${profileApp.url}/search${query}`)).status).toBe(400);
  });
});
