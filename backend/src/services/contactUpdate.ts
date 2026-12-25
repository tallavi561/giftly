// Builds the column changes for PATCH /api/contacts/:id.
//
// Only fields present in the request are written, so a partial update (such as
// a new avatar) keeps everything else. linked_user_id is deliberately absent: a
// link is set only when the contact is created or a request is approved, after
// the target's privacy level has been checked.

const AS_SENT = ['name', 'relationship', 'interests', 'free_text', 'avatar_mode'] as const;
const EMPTY_TO_NULL = [
  'notes', 'gender', 'birth_date', 'city', 'country', 'relationship_status', 'religion', 'avatar_url',
] as const;

export function buildContactUpdate(body: Record<string, unknown>): Record<string, unknown> {
  const update: Record<string, unknown> = {};
  for (const field of AS_SENT) {
    if (body[field] !== undefined) update[field] = body[field];
  }
  for (const field of EMPTY_TO_NULL) {
    if (body[field] !== undefined) update[field] = body[field] || null;
  }
  if (body.has_children !== undefined) update.has_children = body.has_children;
  return update;
}
