import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { startApp } from './helpers.js';

const { from, send } = vi.hoisted(() => ({ from: vi.fn(), send: vi.fn(async () => ({ error: null })) }));

vi.mock('../src/lib/supabase.js', () => ({ supabase: { from }, supabaseForUser: () => ({ from }) }));
vi.mock('resend', () => ({ Resend: class { emails = { send }; } }));

const { default: router } = await import('../src/routes/contactRequests.js');
const { sendContactRequestEmail } = await import('../src/services/email.js');

let app: Awaited<ReturnType<typeof startApp>>;
beforeAll(async () => { app = await startApp('/api/contact-requests', router); });
afterAll(() => app.close());

describe('approving a contact request', () => {
  it('has no route that works without signing in', async () => {
    const res = await fetch(`${app.url}/action?token=abc&action=approve`, { redirect: 'manual' });
    expect(res.status).toBe(404);
    expect(from).not.toHaveBeenCalled();
  });

  it('requires a signed-in user on the in-app route', async () => {
    const res = await fetch(`${app.url}/abc/approve`, { method: 'POST' });
    expect(res.status).toBe(401);
  });

  it('emails a link to the app, not an approval link', async () => {
    await sendContactRequestEmail({ toEmail: 'a@example.com', toName: 'A', requesterName: 'B' });
    const [{ html }] = send.mock.calls[0] as unknown as [{ html: string }];
    expect(html).toContain('/contacts"');
    expect(html).not.toContain('action=approve');
    expect(html).not.toContain('token=');
  });
});
