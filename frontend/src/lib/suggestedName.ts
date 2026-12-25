import type { User } from '@supabase/supabase-js';

const MAX_LENGTH = 80;

/** The name on the person's Google account, to prefill /setup. Empty when there is none. */
export function suggestDisplayName(user: Pick<User, 'user_metadata'> | null): string {
  const { full_name: fullName, name } = user?.user_metadata ?? {};
  for (const candidate of [fullName, name]) {
    if (typeof candidate !== 'string') continue;
    const clean = candidate.replace(/\s+/g, ' ').trim();
    if (clean) return clean.slice(0, MAX_LENGTH).trim();
  }
  return '';
}
