import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { startApp } from './helpers.js';

const { session, insert } = vi.hoisted(() => ({ session: { userId: '' }, insert: vi.fn() }));

const pending = { id: 'r1', requester_id: 'sender', target_user_id: 'recipient', status: 'pending' };

// A minimal table double that applies .eq() filters, so dropping one changes the result.
function table() {
  const filters: [string, unknown][] = [];
  const matches = () => filters.every(([column, value]) => (pending as Record<string, unknown>)[column] === value);
  const query = {
    select: () => query,
    update: () => query,
    eq: (column: string, value: unknown) => { filters.push([column, value]); return query; },
    single: async () => (matches() ? { data: pending, error: null } : { data: null, error: { message: 'none' } }),
    maybeSingle: async () => ({ data: null, error: null }),
    insert: async (row: object) => { insert(row); return { error: null }; },
  };
  return query;
}

vi.mock('../src/lib/supabase.js', () => ({ supabase: { from: table }, supabaseForUser: () => ({ from: table }) }));
vi.mock('../src/middleware/auth.js', () => ({
  requireAuth: (req: any, _res: unknown, next: () => void) => { req.user = { id: session.userId }; req.token = 't'; next(); },
}));
vi.mock('../src/services/email.js', () => ({ sendContactRequestEmail: vi.fn() }));

const { default: router } = await import('../src/routes/contactRequests.js');

let app: Awaited<ReturnType<typeof startApp>>;
beforeAll(async () => { app = await startApp('/api/contact-requests', router); });
afterAll(() => app.close());
beforeEach(() => insert.mockClear());

const approveAs = (userId: string) => {
  session.userId = userId;
  return fetch(`${app.url}/r1/approve`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
  });
};

describe('POST /api/contact-requests/:id/approve', () => {
  it('does not let the sender approve their own request', async () => {
    const res = await approveAs('sender');
    expect(res.status).toBe(404);
    expect(insert).not.toHaveBeenCalled();
  });

  it('lets the recipient approve it', async () => {
    const res = await approveAs('recipient');
    expect(res.status).toBe(200);
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ owner_id: 'sender', linked_user_id: 'recipient' }));
  });
});
