import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { startApp } from './helpers.js';

type Row = Record<string, unknown>;
const { rows, serverWrite, userWrite } = vi.hoisted(() => ({
  rows: {} as Record<string, Record<string, unknown>[]>, serverWrite: vi.fn(), userWrite: vi.fn(),
}));

// Applies filters, and lets a user read only their own profile. An embedded
// profile is never filled in, so names must come from the server's own read.
function client(write: (table: string, change: object) => void, isServer: boolean) {
  return {
    from: (table: string) => {
      let result: Row[] = rows[table].filter(r => isServer || table !== 'user_profiles' || r.user_id === 'me');
      let change: object | null = null;
      const one = async () => ({ data: result[0] ?? null, error: result[0] ? null : { message: 'none' } });
      const query: any = {
        select: () => query, order: () => query,
        eq: (column: string, value: unknown) => { result = result.filter(r => r[column] === value); return query; },
        in: (column: string, values: unknown[]) => { result = result.filter(r => values.includes(r[column])); return query; },
        single: one, maybeSingle: one,
        insert: (row: object) => { write(table, row); return query; },
        update: (values: object) => { change = values; return query; },
        then: (resolve: (r: object) => void) => {
          if (change && result.length > 0) write(table, change);
          resolve({ data: result, error: null });
        },
      };
      return query;
    },
  };
}

vi.mock('../src/lib/supabase.js', () => ({ supabase: client(serverWrite, true), supabaseForUser: () => client(userWrite, false) }));
vi.mock('../src/middleware/auth.js', () => ({
  requireAuth: (req: any, _res: unknown, next: () => void) => { req.user = { id: 'me' }; req.token = 't'; next(); },
}));
vi.mock('../src/services/email.js', () => ({ sendContactRequestEmail: vi.fn() }));

const { default: contacts } = await import('../src/routes/contacts.js');
const { default: contactRequests } = await import('../src/routes/contactRequests.js');

let contactsApp: Awaited<ReturnType<typeof startApp>>;
let requestsApp: Awaited<ReturnType<typeof startApp>>;
beforeAll(async () => {
  contactsApp = await startApp('/contacts', contacts);
  requestsApp = await startApp('/requests', contactRequests);
});
afterAll(() => { contactsApp.close(); requestsApp.close(); });
beforeEach(() => {
  serverWrite.mockClear(); userWrite.mockClear();
  rows.user_profiles = [{ user_id: 'dana', display_name: 'Dana' }, { user_id: 'me', display_name: 'Me' }];
  rows.contacts = [{ id: 'c1', owner_id: 'me', linked_user_id: 'dana' }];
  rows.contact_requests = [
    { id: 'in', requester_id: 'dana', target_user_id: 'me', status: 'pending' },
    { id: 'out', requester_id: 'me', target_user_id: 'dana', status: 'pending' },
  ];
});

const get = async (url: string) => (await fetch(url)).json();

describe('names of other people', () => {
  it('appear in the contact list', async () => {
    expect(await get(contactsApp.url)).toMatchObject([{ id: 'c1', user_profile: { display_name: 'Dana' } }]);
  });

  it('appear on a single contact', async () => {
    expect(await get(`${contactsApp.url}/c1`)).toMatchObject({ user_profile: { display_name: 'Dana' } });
  });

  it('appear on the requests I received, and only on those', async () => {
    const requests = await get(`${requestsApp.url}/incoming`);
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({ id: 'in', requester: { display_name: 'Dana' } });
  });

  it('appear on the requests I sent, and only on those', async () => {
    const requests = await get(`${requestsApp.url}/outgoing`);
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({ id: 'out', target_profile: { display_name: 'Dana' } });
  });
});

describe('answering a request', () => {
  const answer = (action: string, id = 'in') => fetch(`${requestsApp.url}/${id}/${action}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
  });

  it('approving adds both contacts and closes the request, all written by the server', async () => {
    rows.contacts = [];
    expect((await answer('approve')).status).toBe(200);
    expect(serverWrite.mock.calls).toEqual([
      ['contacts', expect.objectContaining({ owner_id: 'dana', linked_user_id: 'me' })],
      ['contacts', expect.objectContaining({ owner_id: 'me', linked_user_id: 'dana' })],
      ['contact_requests', { status: 'approved' }],
    ]);
    expect(userWrite).not.toHaveBeenCalled();
  });

  it.each(['approve', 'reject'])('cannot %s a request sent to someone else', async action => {
    await answer(action, 'out');
    expect(serverWrite).not.toHaveBeenCalled();
  });

  it('rejecting is written by the server', async () => {
    expect((await answer('reject')).status).toBe(204);
    expect(serverWrite.mock.calls).toEqual([['contact_requests', { status: 'rejected' }]]);
    expect(userWrite).not.toHaveBeenCalled();
  });
});
