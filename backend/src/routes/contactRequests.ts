import { Router, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { supabase, supabaseForUser } from '../lib/supabase.js';
import { profileDirectory } from '../infrastructure/supabaseProfileDirectory.js';
import { Logger } from '../lib/logger.js';
import type { AuthRequest } from '../types/index.js';

const router = Router();
const logger = new Logger('contactRequests');

// GET /api/contact-requests/incoming — בקשות שנשלחו אליי
router.get('/incoming', requireAuth, async (req: Request, res: Response) => {
  const { user, token } = req as AuthRequest;
  const db = supabaseForUser(token);
  const { data: reqs, error } = await db
    .from('contact_requests')
    .select('*')
    .eq('target_user_id', user.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });
  if (error) return void res.status(500).json({ error: error.message });

  try {
    const names = await profileDirectory.findNames(reqs.map(r => r.requester_id));
    res.json(reqs.map(r => ({ ...r, requester: names.get(r.requester_id) ?? null })));
  } catch (err) {
    logger.error('Load requester names failed', { error: (err as Error).message });
    res.status(500).json({ error: (err as Error).message });
  }
});

// GET /api/contact-requests/outgoing — בקשות שאני שלחתי
router.get('/outgoing', requireAuth, async (req: Request, res: Response) => {
  const { user, token } = req as AuthRequest;
  const db = supabaseForUser(token);
  const { data, error } = await db
    .from('contact_requests')
    .select('*')
    .eq('requester_id', user.id)
    .order('created_at', { ascending: false });
  if (error) return void res.status(500).json({ error: error.message });

  try {
    const names = await profileDirectory.findNames(data.map(r => r.target_user_id));
    res.json(data.map(r => ({ ...r, target_profile: names.get(r.target_user_id) ?? null })));
  } catch (err) {
    logger.error('Load target names failed', { error: (err as Error).message });
    res.status(500).json({ error: (err as Error).message });
  }
});

// POST /api/contact-requests/:id/approve — אישור בקשה + יצירת איש קשר עבור המבקש
router.post('/:id/approve', requireAuth, async (req: Request, res: Response) => {
  const { user, token } = req as AuthRequest;
  const { contact_name, relationship, reciprocate = true } = req.body as { contact_name?: string; relationship?: string; reciprocate?: boolean };
  const db = supabaseForUser(token);

  // שליפת הבקשה
  const { data: reqRow, error: re } = await db
    .from('contact_requests')
    .select('*')
    .eq('id', req.params.id)
    .eq('target_user_id', user.id)
    .eq('status', 'pending')
    .single();
  if (re || !reqRow) return void res.status(404).json({ error: 'בקשה לא נמצאה' });

  // יצירת איש קשר עבור המבקש (admin client — בשם owner אחר)
  const { error: ce } = await supabase
    .from('contacts')
    .insert({
      owner_id: reqRow.requester_id,
      name: contact_name || reqRow.requester_name || 'ללא שם',
      relationship: relationship || null,
      linked_user_id: user.id,
    });
  if (ce) { logger.error('Create contact on approve failed', ce); return void res.status(500).json({ error: ce.message }); }

  // הדדיות (ברירת מחדל: כן) — המבקש נוסף גם כאיש קשר של המאשר
  if (reciprocate) {
    const { data: existingReciprocal } = await db
      .from('contacts')
      .select('id')
      .eq('owner_id', user.id)
      .eq('linked_user_id', reqRow.requester_id)
      .maybeSingle();
    if (!existingReciprocal) {
      const { error: rce } = await supabase.from('contacts').insert({
        owner_id: user.id,
        name: reqRow.requester_name || 'ללא שם',
        linked_user_id: reqRow.requester_id,
      });
      if (rce) logger.error('Create reciprocal contact on approve failed', rce);
    }
  }

  // עדכון סטטוס הבקשה
  const { error: se } = await supabase
    .from('contact_requests').update({ status: 'approved' }).eq('id', req.params.id).eq('target_user_id', user.id);
  if (se) logger.error('Close approved request failed', { error: se.message });

  logger.info('Request approved', { requestId: req.params.id, reciprocate });
  res.json({ ok: true });
});

// POST /api/contact-requests/:id/reject
router.post('/:id/reject', requireAuth, async (req: Request, res: Response) => {
  const { user } = req as AuthRequest;
  const { error } = await supabase
    .from('contact_requests')
    .update({ status: 'rejected' })
    .eq('id', req.params.id)
    .eq('target_user_id', user.id);
  if (error) return void res.status(400).json({ error: error.message });
  logger.info('Request rejected', { requestId: req.params.id });
  res.status(204).send();
});

export default router;
