// Reads of other people's profiles.
//
// Each method returns a fixed set of fields, so a caller cannot expose more
// than its screen needs. The directory does not check permissions: pass only
// user ids the signed-in user is allowed to see, such as the linked_user_id of
// a contact that was already loaded as theirs.

import type { ProfileName, LinkedProfile, GiftProfile, ProfileSearchResult } from '../types/index.js';

export interface ProfileDirectory {
  findNames(userIds: string[]): Promise<Map<string, ProfileName>>;
  findLinkedProfiles(userIds: string[]): Promise<Map<string, LinkedProfile>>;
  findGiftProfile(userId: string): Promise<GiftProfile | null>;
  /** Matches part of a nickname, or a complete email address. */
  search(query: string): Promise<ProfileSearchResult[]>;
}

interface LinkedContact { linked_user_id: string | null }

export async function attachLinkedProfiles<T extends LinkedContact>(
  directory: ProfileDirectory,
  contacts: T[],
): Promise<(T & { user_profile: LinkedProfile | null })[]> {
  const linkedIds = contacts.flatMap(c => c.linked_user_id ?? []);
  const profiles = await directory.findLinkedProfiles(linkedIds);
  return contacts.map(c => ({
    ...c,
    user_profile: c.linked_user_id ? profiles.get(c.linked_user_id) ?? null : null,
  }));
}
