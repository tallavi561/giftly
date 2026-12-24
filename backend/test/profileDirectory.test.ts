import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/lib/supabase.js', () => ({ supabase: {} }));

const { createSupabaseProfileDirectory } = await import('../src/infrastructure/supabaseProfileDirectory.js');
const { attachLinkedProfiles } = await import('../src/services/profileDirectory.js');
const { loadEffectiveContext } = await import('../src/services/contactRecommendationBatch.js');

// Records each query and answers all of them with the same rows.
function fakeDb(rows: object[], error: { message: string } | null = null) {
  const calls: [string, ...unknown[]][] = [];
  const query: any = { then: (resolve: (r: object) => void) => resolve({ data: error ? null : rows, error }) };
  for (const name of ['select', 'in', 'ilike', 'eq', 'order', 'limit', 'maybeSingle']) {
    query[name] = (...args: unknown[]) => { calls.push([name, ...args]); return query; };
  }
  const argsOf = (name: string) => calls.filter(c => c[0] === name).map(c => c.slice(1));
  return { directory: createSupabaseProfileDirectory({ from: () => query } as any), argsOf };
}

describe('profile search', () => {
  it('requests only name, nickname and privacy level', async () => {
    const { directory, argsOf } = fakeDb([]);
    await directory.search('dana@example.com');
    for (const [fields] of argsOf('select')) expect(fields).toBe('user_id, display_name, nickname, privacy_level');
  });

  it('matches an email only by the complete address', async () => {
    const { directory, argsOf } = fakeDb([]);
    await directory.search('Dana@Example.com');
    expect(argsOf('eq')).toEqual([['email', 'dana@example.com']]);
  });

  it('does not search emails without an @', async () => {
    const { directory, argsOf } = fakeDb([]);
    await directory.search('dana');
    expect(argsOf('eq')).toEqual([]);
  });

  it('treats wildcards as ordinary characters', async () => {
    const { directory, argsOf } = fakeDb([]);
    await directory.search('%_\\');
    expect(argsOf('ilike')).toEqual([['nickname', '%\\%\\_\\\\%']]);
  });

  it('finds nothing for a wildcard that cannot be escaped', async () => {
    const { directory } = fakeDb([{ user_id: 'u1' }]);
    expect(await directory.search('**')).toEqual([]);
  });

  it('returns a person once when nickname and email both match', async () => {
    const { directory } = fakeDb([{ user_id: 'u1' }]);
    expect(await directory.search('a@b')).toHaveLength(1);
  });

  it('reports a database failure', async () => {
    const { directory } = fakeDb([], { message: 'down' });
    await expect(directory.search('dana')).rejects.toThrow('down');
  });
});

describe('reading profiles by id', () => {
  it('requests exactly the fields shown for a linked contact', async () => {
    const { directory, argsOf } = fakeDb([]);
    await directory.findLinkedProfiles(['u1']);
    expect(argsOf('select')).toEqual([[
      'user_id, display_name, nickname, interests, bio, gender, birth_date, city, country, privacy_level, avatar_mode, avatar_url',
    ]]);
  });

  it('requests exactly the fields used for recommendations', async () => {
    const { directory, argsOf } = fakeDb([{}]);
    await directory.findGiftProfile('u1');
    expect(argsOf('select')).toEqual([[
      'display_name, interests, negative_prefs, bio, birth_date, country, gender, relationship_status, has_children, religion',
    ]]);
  });

  it('splits a long list of ids into several requests', async () => {
    const { directory, argsOf } = fakeDb([]);
    await directory.findNames(Array.from({ length: 150 }, (_, i) => `u${i}`));
    expect(argsOf('in').map(([, ids]) => (ids as string[]).length)).toEqual([100, 50]);
  });

  it('attaches a profile only to the contact that is linked to it', async () => {
    const { directory } = fakeDb([{ user_id: 'u1', display_name: 'Dana' }]);
    const contacts = await attachLinkedProfiles(directory, [{ linked_user_id: 'u1' }, { linked_user_id: null }]);
    expect(contacts.map(c => c.user_profile?.display_name ?? null)).toEqual(['Dana', null]);
  });
});

describe('recommendation context of a contact', () => {
  const contact = { name: 'Dani', linked_user_id: 'u1', interests: ['books'] };
  const directoryWith = (findGiftProfile: () => Promise<any>) => ({ findGiftProfile }) as any;

  it('uses the linked profile', async () => {
    const directory = directoryWith(async () => ({ display_name: 'Dana', interests: ['music'], gender: 'female' }));
    expect(await loadEffectiveContext(directory, contact)).toMatchObject({ name: 'Dana', gender: 'female', cleanInterests: ['music', 'books'] });
  });

  it('falls back to the contact details when the profile cannot be read', async () => {
    const directory = directoryWith(async () => { throw new Error('down'); });
    expect(await loadEffectiveContext(directory, contact)).toMatchObject({ name: 'Dani', cleanInterests: ['books'] });
  });
});
