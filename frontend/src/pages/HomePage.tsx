import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { Logger } from '../lib/logger.js';
import type { Contact, Event, MatchedDeal } from '../types/index.js';
import ProductImage from '../components/ProductImage.js';
import ProductMosaic from '../components/ProductMosaic.js';
import Avatar from '../components/Avatar.js';
import SkeletonCards from '../components/SkeletonCards.js';
import { nextEventOccurrence, daysUntil } from '../lib/utils.js';
import { useDirectionIcons, useTexts, formatDate, type Texts } from '../i18n/index.js';
import { eventTypeLabel } from '../lib/storedHebrew.js';

const logger = new Logger('HomePage');

function formatCountdown(days: number, t: Texts): string {
  if (days === 0) return t.common.today;
  if (days === 1) return t.common.tomorrow;
  return t.home.inDays(days);
}

// Deals are matched for "buy ahead of a future event" — months read better
// than a raw day count once we're out that far (spec: FRONTEND_SPEC2.md §10).
function formatDealTiming(days: number, t: Texts): string {
  if (days >= 60) return t.home.inMonths(Math.round(days / 30));
  return formatCountdown(days, t);
}

interface SelfSuggestionSlim { id: string; rating: number | null; batch_id: string }
interface UpcomingItem { contact: Contact; eventId: string; type: string; days: number; occurrence: Date }

// The Home tab — ported from UX-UI/GEMINI/HOME.html: one "spotlight" hero
// card for the single most urgent contact/event, a row of (currently
// decorative — see .home-cat-chip below) quick-idea filters, and a compact
// "upcoming in calendar" list for everything else. The unrated-suggestions
// banner isn't in that mockup (it only shows one static state) but is kept —
// it's a real feature from the original FRONTEND_SPEC.md §9(1) plan, not
// something the mockup round removed.
export default function HomePage() {
  const t = useTexts();
  const icons = useDirectionIcons();
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [unratedSuggestions, setUnratedSuggestions] = useState(0);
  const [deals, setDeals] = useState<MatchedDeal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.contacts.list(),
      api.events.list(),
      api.selfRecommendations.list().catch(() => [] as SelfSuggestionSlim[]),
      api.deals.forMe().catch(err => { logger.error('Load deals failed', err); return [] as MatchedDeal[]; }),
    ]).then(([c, ev, suggestions, matchedDeals]: any[]) => {
      logger.info('Home loaded');
      setContacts(c);
      setEvents(ev);
      // Only the latest batch matters — older unrated suggestions are stale by design.
      const latestBatchId = suggestions[0]?.batch_id;
      setUnratedSuggestions(
        latestBatchId ? suggestions.filter((s: any) => s.batch_id === latestBatchId && s.rating === null).length : 0,
      );
      setDeals(matchedDeals);
      setLoading(false);
    }).catch(err => {
      logger.error('Home load failed', err);
      setLoading(false);
    });
  }, []);

  const upcoming = useMemo(() => {
    const map = new Map<string, UpcomingItem>();
    for (const ev of events) {
      const occurrence = nextEventOccurrence(ev);
      if (!occurrence) continue;
      const days = daysUntil(occurrence);
      const existing = map.get(ev.contact_id);
      if (!existing || days < existing.days) {
        const contact = contacts.find(c => c.id === ev.contact_id);
        if (contact) map.set(ev.contact_id, { contact, eventId: ev.id, type: ev.type, days, occurrence });
      }
    }
    return [...map.values()].sort((a, b) => a.days - b.days);
  }, [contacts, events]);

  const [spotlight, ...rest] = upcoming;
  const upcomingByContact = useMemo(() => new Map(upcoming.map(u => [u.contact.id, u])), [upcoming]);

  return (
    <>
      {/* The event card carries the visible heading; without one the page still needs a name */}
      {(loading || !spotlight) && <h1 className="sr-only">{t.home.title}</h1>}

      {loading ? (
        <SkeletonCards hero />
      ) : !spotlight ? (
        <div className="empty-state" style={{ marginTop: 20 }}>
          <span className="material-symbols-outlined">event_available</span>
          {contacts.length === 0
            ? t.home.noContacts
            : t.home.noUpcoming}
        </div>
      ) : (
        <>
          {(() => {
            const name = (spotlight.contact.user_profile as any)?.display_name ?? spotlight.contact.name;
            const firstName = name.trim().split(' ')[0];
            return (
              <section
                className="hero"
                onClick={() => navigate(`/contact/${spotlight.contact.id}/find-gift?event=${spotlight.eventId}`)}
              >
                <div className="hero-art">
                  <ProductMosaic items={deals.map(m => ({ src: m.deal.image_url, category: m.category_label }))} />
                  <span className="hero-badge">{formatCountdown(spotlight.days, t)}</span>
                </div>
                <div className="hero-text">
                  <h1>{t.events.titleFor(eventTypeLabel(spotlight.type, t), firstName)}</h1>
                  <p className="hero-when">
                    {formatDate(spotlight.occurrence, { weekday: 'long', day: 'numeric', month: 'long' })}
                  </p>
                <button type="button" className="home-spotlight-btn">
                  <span>{t.home.findGifts}</span>
                  <span className="material-symbols-outlined" aria-hidden="true">{icons.forward}</span>
                </button>
                </div>
              </section>
            );
          })()}

          {unratedSuggestions > 0 && (
            <div className="home-suggestions-banner" onClick={() => navigate('/my-gifts')}>
              <span className="material-symbols-outlined icon-fill">auto_awesome</span>
              <div>
                <strong>{t.home.newSuggestions(unratedSuggestions)}</strong>
                <p>{t.home.rateThem}</p>
              </div>
              <span className="material-symbols-outlined">{icons.next}</span>
            </div>
          )}

          {deals.length > 0 && (
            <>
              <div className="home-deals-header">
                <h3>
                  {t.home.dealsTitle}
                </h3>
                <p>{t.home.dealsIntro}</p>
              </div>
              <div className="home-deals-scroll">
                {deals.map(m => {
                  // Only try to attach a specific "for X's birthday" event
                  // when the deal matched exactly one contact — once it's
                  // matched to several (e.g. two contacts who both like
                  // books), picking one contact's event to headline would be
                  // arbitrary, so just list everyone it's relevant to.
                  const namesText = m.contacts.map(c => c.contact_name).join(', ');
                  const upcomingForContact = m.contacts.length === 1 ? upcomingByContact.get(m.contacts[0].contact_id) : undefined;
                  const forEventText = upcomingForContact
                    ? `${t.events.titleFor(eventTypeLabel(upcomingForContact.type, t), namesText)} (${formatDealTiming(upcomingForContact.days, t)})`
                    : namesText;
                  return (
                    <a key={m.deal.id} className="home-deal-card" href={m.deal.source_url} target="_blank" rel="noreferrer">
                      {m.deal.discount_pct != null && <span className="home-deal-badge">-{m.deal.discount_pct}%</span>}
                      <ProductImage src={m.deal.image_url} alt={m.deal.title} category={m.category_label} />
                      <div className="home-deal-for-event">
                        <span className="material-symbols-outlined">calendar_month</span>
                        {forEventText}
                      </div>
                      <div className="home-deal-title">{m.deal.title}</div>
                      <div className="home-deal-category">
                        <span className="home-deal-category-badge">{m.category_label}</span>
                        <span className="home-deal-reason">{m.match_reason}</span>
                      </div>
                      <div className="home-deal-pricing">
                        {m.deal.current_price != null && <span className="current-price">₪{m.deal.current_price}</span>}
                        {m.deal.original_price != null && <span className="original-price">₪{m.deal.original_price}</span>}
                      </div>
                      <span className="home-deal-action-btn">
                        {t.home.dealDetails}
                        <span className="material-symbols-outlined">{icons.forward}</span>
                      </span>
                    </a>
                  );
                })}
              </div>
            </>
          )}

          <div className="home-section-title">
            <h3>{t.home.quickIdeas}</h3>
            <span className="home-soon">{t.home.soon}</span>
          </div>
          <div className="home-categories-row">
            <div className="home-cat-chip">
              <span className="material-symbols-outlined">card_giftcard</span>
              {t.home.popularGifts}
            </div>
            <div className="home-cat-chip">
              <span className="material-symbols-outlined">local_cafe</span>
              {t.home.experiences}
            </div>
            <div className="home-cat-chip">
              <span className="material-symbols-outlined">sell</span>
              {t.home.underPrice}
            </div>
          </div>

          {rest.length > 0 && (
            <>
              <div className="home-section-title">
                <h3>{t.home.comingUp}</h3>
                <a onClick={() => navigate('/calendar')}>{t.home.showAll}</a>
              </div>
              <div className="home-upcoming-list">
                {rest.map(item => {
                  const { contact } = item;
                  const profile = contact.user_profile;
                  const name = profile?.display_name ?? contact.name;
                  return (
                    <div key={item.contact.id} className="home-event-card-item" onClick={() => navigate(`/contact/${item.contact.id}`)}>
                      <div className="home-event-item-right">
                        <div className="home-event-item-icon">
                          <Avatar
                            name={name}
                            gender={profile?.gender ?? contact.gender}
                            birthDate={profile?.birth_date ?? contact.birth_date}
                            avatarMode={profile?.avatar_mode ?? contact.avatar_mode}
                            avatarUrl={profile?.avatar_url ?? contact.avatar_url}
                            size={52}
                          />
                        </div>
                        <div className="home-event-item-info">
                          <h4>{t.events.titleFor(eventTypeLabel(item.type, t), name)}</h4>
                          <p>{formatDate(item.occurrence, { day: 'numeric', month: 'long' })}</p>
                        </div>
                      </div>
                      <span className={`home-event-item-tag${item.days <= 7 ? ' soon' : ''}`}>{formatCountdown(item.days, t)}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
