import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase.js';
import type { ProfileDirectory } from '../services/profileDirectory.js';
import type { ProfileName, LinkedProfile, GiftProfile, ProfileSearchResult } from '../types/index.js';

const NAME_FIELDS = 'user_id, display_name, nickname';
const LINKED_FIELDS = `${NAME_FIELDS}, interests, bio, gender, birth_date, city, country, privacy_level, avatar_mode, avatar_url`;
const GIFT_FIELDS = 'display_name, interests, negative_prefs, bio, birth_date, country, gender, relationship_status, has_children, religion';
const SEARCH_FIELDS = `${NAME_FIELDS}, privacy_level`;
const SEARCH_LIMIT = 10;
const IDS_PER_REQUEST = 100; // the ids travel in the URL, which has a length limit

export function createSupabaseProfileDirectory(db: SupabaseClient): ProfileDirectory {
  async function findByIds<T extends { user_id: string }>(userIds: string[], fields: string): Promise<Map<string, T>> {
    const ids = [...new Set(userIds)];
    const found = new Map<string, T>();
    for (let start = 0; start < ids.length; start += IDS_PER_REQUEST) {
      const { data, error } = await db.from('user_profiles').select(fields)
        .in('user_id', ids.slice(start, start + IDS_PER_REQUEST));
      if (error) throw new Error(error.message);
      for (const profile of data as unknown as T[]) found.set(profile.user_id, profile);
    }
    return found;
  }

  async function searchByNickname(query: string): Promise<ProfileSearchResult[]> {
    // PostgREST reads * as a wildcard and offers no way to escape it.
    if (query.includes('*')) return [];
    const literal = query.replace(/[\\%_]/g, '\\$&');
    const { data, error } = await db.from('user_profiles').select(SEARCH_FIELDS)
      .ilike('nickname', `%${literal}%`).order('nickname').limit(SEARCH_LIMIT);
    if (error) throw new Error(error.message);
    return data as ProfileSearchResult[];
  }

  async function searchByEmail(query: string): Promise<ProfileSearchResult[]> {
    if (!query.includes('@')) return [];
    const { data, error } = await db.from('user_profiles').select(SEARCH_FIELDS).eq('email', query.toLowerCase());
    if (error) throw new Error(error.message);
    return data as ProfileSearchResult[];
  }

  return {
    findNames: ids => findByIds<ProfileName>(ids, NAME_FIELDS),
    findLinkedProfiles: ids => findByIds<LinkedProfile>(ids, LINKED_FIELDS),

    async findGiftProfile(userId) {
      const { data, error } = await db.from('user_profiles').select(GIFT_FIELDS).eq('user_id', userId).maybeSingle();
      if (error) throw new Error(error.message);
      return data as GiftProfile | null;
    },

    async search(query) {
      const [byEmail, byNickname] = await Promise.all([searchByEmail(query), searchByNickname(query)]);
      const unique = new Map([...byEmail, ...byNickname].map(p => [p.user_id, p]));
      return [...unique.values()].slice(0, SEARCH_LIMIT);
    },
  };
}

export const profileDirectory = createSupabaseProfileDirectory(supabase);
