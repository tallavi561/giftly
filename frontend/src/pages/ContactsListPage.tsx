import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../lib/api.js';
import { Logger } from '../lib/logger.js';
import { BRAND_NAME } from '../lib/brand.js';
import type { Contact, ContactRequest, ProfileSearchResult, Recommendation } from '../types/index.js';
import LocationBirthFields from '../components/LocationBirthFields.js';
import InterestPicker from '../components/InterestPicker.js';
import GenderSelect from '../components/GenderSelect.js';
import { useShellConfig } from '../components/AppShellLayout.js';
import DirectoryRow from '../components/DirectoryRow.js';
import Avatar from '../components/Avatar.js';
import SkeletonCards from '../components/SkeletonCards.js';
import ContactProfileFields from '../components/ContactProfileFields.js';
import { useTexts, formatDate, compareNames } from '../i18n/index.js';
import { UNNAMED_CONTACT } from '../lib/storedHebrew.js';

const logger = new Logger('ContactsListPage');

const EMPTY_FORM = { name: '', relationship: '', interests: [] as string[], free_text: '', notes: '', gender: '', birth_date: '', city: '', country: '', relationship_status: '', has_children: '' as '' | 'true' | 'false', religion: '' };

const PRIVACY_BADGE: Record<string, string> = { public: '🔓', approval: '✋', password: '🔑' };
const PRIVACY_ICON: Record<string, string> = { public: 'public', approval: 'pan_tool', password: 'lock' };

// Pure browse/search/add list — no responsibility for "what's urgent now",
// that lives on the Home page instead (spec §9(2) in the old FRONTEND_SPEC.md).
export default function ContactsListPage() {
  const t = useTexts();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [nameFilter, setNameFilter] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ProfileSearchResult[]>([]);
  const [linkedUser, setLinkedUser] = useState<ProfileSearchResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [privacyPassword, setPrivacyPassword] = useState('');
  const [pendingPrivacy, setPendingPrivacy] = useState<'password' | null>(null);

  const [incomingRequests, setIncomingRequests] = useState<ContactRequest[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<ContactRequest[]>([]);
  const [reciprocatePrompt, setReciprocatePrompt] = useState<ContactRequest | null>(null);

  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<Recommendation[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      api.contacts.list(),
      api.contactRequests.incoming().catch(() => []),
      api.contactRequests.outgoing().catch(() => []),
    ]).then(([c, inc, out]: any[]) => {
      logger.info('Contacts list loaded');
      setContacts(c);
      setIncomingRequests(inc);
      setOutgoingRequests(out);
      setLoading(false);
    }).catch(err => {
      logger.error('Contacts list load failed', err);
      setLoading(false);
    });
  }, []);

  const visibleContacts = useMemo(() => {
    const sorted = [...contacts].sort((a, b) => {
      const nameA = (a.user_profile as any)?.display_name ?? a.name;
      const nameB = (b.user_profile as any)?.display_name ?? b.name;
      return compareNames(nameA, nameB);
    });
    if (!nameFilter.trim()) return sorted;
    const q = nameFilter.trim().toLowerCase();
    return sorted.filter(c => ((c.user_profile as any)?.display_name ?? c.name).toLowerCase().includes(q));
  }, [contacts, nameFilter, t]);

  async function openHistory() {
    setShowHistory(true);
    if (history.length === 0) {
      setHistoryLoading(true);
      const recs = await api.recommendations.list();
      setHistory(recs);
      setHistoryLoading(false);
    }
  }

  async function handleSearch() {
    if (searchQuery.length < 2) return;
    setSearching(true);
    const results = await api.userProfile.search(searchQuery);
    setSearchResults(results);
    setSearching(false);
  }

  function selectLinkedUser(u: ProfileSearchResult) {
    setLinkedUser(u);
    setForm(f => ({ ...f, name: u.display_name, interests: [] }));
    setSearchResults([]);
    setSearchQuery('');
    setPrivacyPassword('');
    setPendingPrivacy(u.privacy_level === 'password' ? 'password' : null);
  }

  async function createContact(e: FormEvent) {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      name: linkedUser ? linkedUser.display_name : form.name,
      relationship: form.relationship || null,
      linked_user_id: linkedUser?.user_id ?? null,
      interests: form.interests,
      free_text: form.free_text || null,
      notes: form.notes || null,
      gender: form.gender || null,
      birth_date: form.birth_date || null,
      city: form.city || null,
      country: form.country || null,
      relationship_status: form.relationship_status || null,
      has_children: form.has_children === 'true' ? true : form.has_children === 'false' ? false : null,
      religion: form.religion || null,
    };
    if (linkedUser?.privacy_level === 'password') payload.privacy_password = privacyPassword;
    try {
      const result: any = await api.contacts.create(payload);
      if (result?.status === 'pending_approval') {
        const fakeReq: ContactRequest = {
          id: Math.random().toString(),
          requester_id: user!.id,
          requester_name: null,
          target_user_id: linkedUser!.user_id,
          status: 'pending',
          created_at: new Date().toISOString(),
          target_profile: { display_name: linkedUser!.display_name, nickname: linkedUser!.nickname },
        };
        setOutgoingRequests(r => [fakeReq, ...r]);
        setShowForm(false);
        setForm(EMPTY_FORM);
        setLinkedUser(null);
        alert(t.contacts.followRequestSent(linkedUser!.display_name));
        return;
      }
      logger.info('Contact created', { id: result.id });
      setContacts(c => [...c, result]);
      setShowForm(false);
      setForm(EMPTY_FORM);
      setLinkedUser(null);
      navigate(`/contact/${result.id}?newContact=true`);
    } catch (err) {
      alert((err as Error).message);
    }
  }

  async function approveRequest(req: ContactRequest, reciprocate: boolean) {
    await api.contactRequests.approve(req.id, req.requester_name ?? UNNAMED_CONTACT, null, reciprocate);
    setIncomingRequests(r => r.filter(x => x.id !== req.id));
    setReciprocatePrompt(null);
  }

  async function rejectRequest(req: ContactRequest) {
    await api.contactRequests.reject(req.id);
    setIncomingRequests(r => r.filter(x => x.id !== req.id));
  }

  function openForm() {
    setShowForm(true);
    setLinkedUser(null);
    setForm(EMPTY_FORM);
    setSearchQuery('');
    setSearchResults([]);
    setPrivacyPassword('');
    setPendingPrivacy(null);
  }

  const pendingOut = outgoingRequests.filter(r => r.status === 'pending');

  const headerExtra = (
    <>
      <button className="icon-btn" onClick={openHistory} title={t.contacts.history}>
        <span className="material-symbols-outlined">history</span>
      </button>
    </>
  );
  useShellConfig({ headerExtra });

  return (
    <>
      {/* Requests */}
      {incomingRequests.length > 0 && (
        <div className="requests-section">
          <p className="requests-title">
            <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 18 }}>notifications_active</span>
            {t.contacts.incomingRequests(incomingRequests.length)}
          </p>
          {incomingRequests.map(r => (
            <div key={r.id} className="request-card">
              <div>
                <p className="req-name">{(r as any).requester?.display_name ?? r.requester_name ?? t.common.user}</p>
                <p className="req-sub">{t.contacts.wantsToAddYou}</p>
              </div>
              <div className="request-actions">
                <button className="btn-icon-sm approve" onClick={() => setReciprocatePrompt(r)} title={t.contacts.approve}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check</span>
                </button>
                <button className="btn-icon-sm reject" onClick={() => rejectRequest(r)} title={t.contacts.reject}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pendingOut.length > 0 && (
        <div className="requests-section">
          <p className="requests-title">
            <span className="material-symbols-outlined" style={{ color: 'var(--outline)', fontSize: 18 }}>hourglass_empty</span>
            {t.contacts.outgoingRequests}
          </p>
          {pendingOut.map(r => (
            <div key={r.id} className="request-card pending-out">
              <div>
                <p className="req-name">{r.target_profile?.display_name ?? t.common.user}</p>
                <p className="req-sub">{t.contacts.awaitingApproval(r.target_profile?.nickname)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Header */}
      <div className="page-heading" style={{ marginBottom: 0 }}>
        <h1>{t.contacts.title}</h1>
        <p>{t.contacts.intro}</p>
      </div>

      {contacts.length > 0 && (
        <div className="contact-search-wrap">
          <input
            className="contact-search-input"
            placeholder={t.contacts.filterPlaceholder}
            value={nameFilter}
            onChange={e => setNameFilter(e.target.value)}
          />
          <span className="material-symbols-outlined contact-search-icon">search</span>
        </div>
      )}

      {/* Floating add-contact button */}
      <button className="btn-fab" onClick={openForm} title={t.contacts.add}>
        <span className="material-symbols-outlined">add</span>
      </button>

      {/* Contacts grid */}
      {loading ? (
        <SkeletonCards count={6} />
      ) : contacts.length === 0 && !showForm ? (
        <div className="empty-state">
          <span className="material-symbols-outlined">people</span>
          {t.contacts.empty}
        </div>
      ) : visibleContacts.length === 0 ? (
        <div className="empty-state">
          <span className="material-symbols-outlined">search_off</span>
          {t.contacts.noMatch(nameFilter)}
        </div>
      ) : (
        <div className="directory">
          {visibleContacts.map(c => {
            const name = (c.user_profile as any)?.display_name ?? c.name;
            const profile = c.user_profile;
            return (
              <DirectoryRow key={c.id} name={name} note={c.relationship} onClick={() => navigate(`/contact/${c.id}`)}>
                <Avatar
                  name={name}
                  gender={profile?.gender ?? c.gender}
                  birthDate={profile?.birth_date ?? c.birth_date}
                  avatarMode={profile?.avatar_mode ?? c.avatar_mode}
                  avatarUrl={profile?.avatar_url ?? c.avatar_url}
                  size={84}
                />
              </DirectoryRow>
            );
          })}
        </div>
      )}
      {/* Reciprocate confirmation — asked on every approve, default answer is "yes" */}
      {reciprocatePrompt && (
        <div className="modal-overlay" onClick={() => setReciprocatePrompt(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: 360, textAlign: 'center' }}>
            <h3>
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 22 }}>diversity_3</span>
              {t.contacts.approvalTitle}
            </h3>
            <p style={{ color: 'var(--on-surface-variant)', fontSize: 14, margin: '8px 0 20px' }}>
              {t.contacts.addBackQuestion((reciprocatePrompt as any).requester?.display_name ?? reciprocatePrompt.requester_name)}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button className="login-submit-btn" onClick={() => approveRequest(reciprocatePrompt, true)} autoFocus>
                {t.contacts.addBackYes}
              </button>
              <button className="btn-tonal" onClick={() => approveRequest(reciprocatePrompt, false)}>
                {t.contacts.addBackNo}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Add Contact Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)', marginInlineEnd: 8, fontSize: 22 }}>person_add</span>
              {t.contacts.newContact}
            </h3>
            <form onSubmit={createContact} className="fields-stack">
              {/* Search linked user */}
              {!linkedUser ? (
                <div>
                  <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                    {t.contacts.searchHint(BRAND_NAME)}
                  </p>
                  <div className="search-bar">
                    <input
                      className="field"
                      placeholder={t.contacts.searchPlaceholder}
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleSearch())}
                    />
                    <button type="button" className="btn-tonal" onClick={handleSearch} disabled={searching} style={{ width: 'auto', padding: '0 16px', flexShrink: 0 }}>
                      {searching ? '...' : <span className="material-symbols-outlined">search</span>}
                    </button>
                  </div>
                  {searchResults.length > 0 && (
                    <div className="search-results-list">
                      {searchResults.map(u => (
                        <div key={u.user_id} className="search-result-item" onClick={() => selectLinkedUser(u)}>
                          <strong>{u.display_name}</strong>
                          <span>{PRIVACY_BADGE[u.privacy_level] ?? ''} @{u.nickname}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {searchResults.length === 0 && searchQuery && !searching && (
                    <p style={{ fontSize: 12, color: 'var(--outline)', marginTop: 6 }}>{t.contacts.notFound}</p>
                  )}
                </div>
              ) : (
                <>
                  <div className="linked-badge">
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{PRIVACY_ICON[linkedUser.privacy_level] ?? 'link'}</span>
                    {t.contacts.linkedTo} <strong>{linkedUser.display_name}</strong> (@{linkedUser.nickname})
                    <button type="button" className="remove-link" onClick={() => { setLinkedUser(null); setForm(EMPTY_FORM); setPendingPrivacy(null); }}>{t.contacts.removeLink}</button>
                  </div>
                  {pendingPrivacy === 'password' && (
                    <div className="privacy-gate">
                      <p>{t.contacts.protectedUser}</p>
                      <input type="password" placeholder={t.contacts.accessCodePlaceholder} value={privacyPassword} onChange={e => setPrivacyPassword(e.target.value)} required />
                    </div>
                  )}
                  <div className="field">
                    <label>{t.contacts.optionalNotes}</label>
                    <textarea placeholder={t.contacts.notesPlaceholder} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} />
                  </div>
                </>
              )}

              {!linkedUser && (
                <div className="field">
                  <label>{t.contacts.name}</label>
                  <input placeholder={t.contacts.namePlaceholder} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                </div>
              )}

              <div className="field">
                <label>{t.contacts.relationship}</label>
                <input placeholder={t.contacts.relationshipPlaceholder} value={form.relationship} onChange={e => setForm(f => ({ ...f, relationship: e.target.value }))} />
              </div>

              {!linkedUser && (
                <>
                  <div className="field">
                    <label>{t.contacts.interests}</label>
                    <InterestPicker value={form.interests} onChange={tags => setForm(f => ({ ...f, interests: tags }))} />
                  </div>
                  <div className="field">
                    <label>{t.contacts.description}</label>
                    <textarea placeholder={t.contacts.descriptionPlaceholder} value={form.free_text} onChange={e => setForm(f => ({ ...f, free_text: e.target.value }))} rows={2} />
                  </div>
                  <div className="field">
                    <label>{t.fields.gender}</label>
                    <GenderSelect value={form.gender} onChange={v => setForm(f => ({ ...f, gender: v }))} />
                  </div>
                  <LocationBirthFields
                    birth_date={form.birth_date}
                    city={form.city}
                    country={form.country}
                    onChange={(field, value) => setForm(f => ({ ...f, [field]: value }))}
                  />
                  <ContactProfileFields
                    relationship_status={form.relationship_status}
                    has_children={form.has_children}
                    religion={form.religion}
                    onChange={(field, value) => setForm(f => ({ ...f, [field]: value }))}
                  />
                </>
              )}

              <div className="form-row-btns">
                <button type="submit" className="btn-filled">{t.common.save}</button>
                <button type="button" className="btn-surface" onClick={() => setShowForm(false)}>{t.common.cancel}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History panel */}
      {showHistory && (
        <>
          <div className="panel-overlay" onClick={() => setShowHistory(false)} />
          <aside className="panel">
            <div className="panel-header">
              <h2>
                <span className="material-symbols-outlined" style={{ color: 'var(--primary)', marginInlineEnd: 8 }}>history</span>
                {t.contacts.historyTitle}
              </h2>
              <button className="panel-close" onClick={() => setShowHistory(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="panel-body">
              {historyLoading ? (
                <div className="ai-loader">
                  <div className="ai-loader-dots"><span /><span /><span /></div>
                  <p className="ai-loader-text">{t.common.loading}</p>
                </div>
              ) : history.length === 0 ? (
                <div className="empty-state">
                  <span className="material-symbols-outlined">lightbulb</span>
                  {t.contacts.noHistory}
                </div>
              ) : (
                history.map(r => (
                  <div key={r.id} className="history-list-item">
                    <div className="history-item-top">
                      <span className="history-contact-name">{r.contact?.name ?? '—'}</span>
                      <span className="history-price">{t.contacts.approximatePrice(r.estimated_price)}</span>
                    </div>
                    <p className="history-title">{r.title}</p>
                    <p className="history-date">{formatDate(new Date(r.created_at))}</p>
                  </div>
                ))
              )}
            </div>
          </aside>
        </>
      )}
    </>
  );
}
