import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { startApp } from './helpers.js';

const { update } = vi.hoisted(() => ({ update: vi.fn() }));

vi.mock('../src/lib/supabase.js', () => ({
  supabase: {},
  supabaseForUser: () => ({
    from: () => ({
      update: (changes: object) => {
        update(changes);
        return { eq: () => ({ select: () => ({ single: async () => ({ data: changes, error: null }) }) }) };
      },
    }),
  }),
}));
vi.mock('../src/middleware/auth.js', () => ({
  requireAuth: (req: any, _res: unknown, next: () => void) => { req.user = { id: 'me' }; req.token = 't'; next(); },
}));
vi.mock('../src/services/email.js', () => ({ sendContactRequestEmail: vi.fn() }));

const { default: router } = await import('../src/routes/contacts.js');

let app: Awaited<ReturnType<typeof startApp>>;
beforeAll(async () => { app = await startApp('/api/contacts', router); });
afterAll(() => app.close());
beforeEach(() => update.mockClear());

const patch = (body: object) => fetch(`${app.url}/c1`, {
  method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

describe('PATCH /api/contacts/:id', () => {
  it('never changes the linked user', async () => {
    await patch({ name: 'Dana', linked_user_id: 'someone-else' });
    expect(update).toHaveBeenCalledWith({ name: 'Dana' });
  });

  it('writes only the fields that were sent', async () => {
    await patch({ avatar_mode: 'photo', avatar_url: 'https://example.com/a.png' });
    expect(update).toHaveBeenCalledWith({ avatar_mode: 'photo', avatar_url: 'https://example.com/a.png' });
  });

  it('clears a field that was sent empty', async () => {
    await patch({ notes: '', birth_date: null, has_children: false });
    expect(update).toHaveBeenCalledWith({ notes: null, birth_date: null, has_children: false });
  });

  it('rejects a request with nothing to update', async () => {
    const res = await patch({ linked_user_id: 'someone-else' });
    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });
});
