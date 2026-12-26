import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { Logger } from '../lib/logger.js';
import DirectoryRow from '../components/DirectoryRow.js';
import { toneFor } from '../lib/tones.js';
import SkeletonCards from '../components/SkeletonCards.js';
import { useTexts } from '../i18n/index.js';

const logger = new Logger('GroupsPage');

interface GroupRow { id: string; name: string; role: 'owner' | 'member'; created_at: string }
interface PendingInvite { id: string; group_id: string; groups?: { name: string }; inviter_name: string | null }

// Groups list — spec §9.1 in Specs/Front/FRONTEND_SPEC2.md.
export default function GroupsPage() {
  const t = useTexts();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [pending, setPending] = useState<PendingInvite[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [responding, setResponding] = useState<string | null>(null);

  function load() {
    return Promise.all([api.groups.list(), api.groupInvites.pending()]).then(([g, p]) => {
      setGroups(g);
      setPending(p);
    }).catch(err => logger.error('Load groups failed', err));
  }

  useEffect(() => { load().finally(() => setLoading(false)); }, []);

  async function createGroup(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const created = await api.groups.create(name.trim());
      logger.info('Group created', { id: created.id });
      setShowForm(false);
      setName('');
      navigate(`/groups/${created.id}`);
    } catch (err) {
      alert((err as Error).message);
    }
  }

  async function respond(invite: PendingInvite, action: 'ACCEPT' | 'DECLINE') {
    setResponding(invite.id);
    try {
      await api.groupInvites.respond(invite.id, action);
      setPending(p => p.filter(x => x.id !== invite.id));
      if (action === 'ACCEPT') load();
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setResponding(null);
    }
  }

  return (
    <>
      <div className="page-heading" style={{ marginBottom: 0 }}>
        <h1>{t.groups.title}</h1>
        <p>{t.groups.intro}</p>
      </div>

      {pending.length > 0 && (
        <div className="requests-section">
          <p className="requests-title">
            <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 18 }}>groups</span>
            {t.groups.pendingInvites(pending.length)}
          </p>
          {pending.map(inv => (
            <div key={inv.id} className="request-card">
              <div>
                <p className="req-name">{inv.groups?.name ?? t.groups.group}</p>
                <p className="req-sub">{inv.inviter_name ? t.groups.invitedBy(inv.inviter_name) : t.groups.invited}</p>
              </div>
              <div className="request-actions">
                <button className="btn-icon-sm approve" disabled={responding === inv.id} onClick={() => respond(inv, 'ACCEPT')} title={t.groups.join}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check</span>
                </button>
                <button className="btn-icon-sm reject" disabled={responding === inv.id} onClick={() => respond(inv, 'DECLINE')} title={t.groups.decline}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button className="btn-fab" onClick={() => setShowForm(true)} title={t.groups.newGroup}>
        <span className="material-symbols-outlined">add</span>
      </button>

      {loading ? (
        <SkeletonCards count={2} />
      ) : groups.length === 0 && pending.length === 0 ? (
        <div className="empty-state">
          <span className="material-symbols-outlined">groups</span>
          {t.groups.empty}
        </div>
      ) : (
        <div className="directory">
          {groups.map(g => (
            <DirectoryRow key={g.id} name={g.name} note={g.role === 'owner' ? t.groups.youCreated : t.groups.youAreMember} onClick={() => navigate(`/groups/${g.id}`)}>
              <span aria-hidden="true" className={`material-symbols-outlined directory-icon ${toneFor(g.id + g.name)}`}>groups</span>
            </DirectoryRow>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)', marginInlineEnd: 8, fontSize: 22 }}>group_add</span>
              {t.groups.newGroup}
            </h3>
            <form onSubmit={createGroup} className="fields-stack">
              <div className="field">
                <label>{t.groups.name}</label>
                <input placeholder={t.groups.namePlaceholder} value={name} onChange={e => setName(e.target.value)} required autoFocus />
              </div>
              <div className="form-row-btns">
                <button type="submit" className="btn-filled">{t.groups.create}</button>
                <button type="button" className="btn-surface" onClick={() => setShowForm(false)}>{t.common.cancel}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
