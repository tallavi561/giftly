import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { Logger } from '../lib/logger.js';
import { useShellConfig } from '../components/AppShellLayout.js';
import ProductImage from '../components/ProductImage.js';
import { useTexts } from '../i18n/index.js';

const logger = new Logger('MyGiftsPage');

interface SelfSuggestion {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  search_query: string | null;
  rating: number | null;
  created_at: string;
  // Both hotlinked straight from the retailer, never downloaded/stored by us —
  // populated only for catalog-backed suggestions with a real source link.
  image_url?: string | null;
  source_url?: string | null;
}

type FeedbackReason = 'WRONG_CONCEPT' | 'WRONG_PRODUCT' | 'TOO_GENERIC';
const REASONS: FeedbackReason[] = ['WRONG_CONCEPT', 'WRONG_PRODUCT', 'TOO_GENERIC'];

function StarRating({ value, big, onChange }: { value: number | null; big?: boolean; onChange: (r: number) => void }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const display = hovered ?? value ?? 0;
  return (
    <div className={`mg-star-rating${big ? ' big' : ''}`} onMouseLeave={() => setHovered(null)}>
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          className={`mg-star-btn${display >= n ? ' active' : ''}`}
          onMouseEnter={() => setHovered(n)}
          onClick={() => onChange(n)}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: display >= n ? "'FILL' 1" : "'FILL' 0" }}>star</span>
        </button>
      ))}
    </div>
  );
}

function FeedCard({ s, isActive, onRate }: { s: SelfSuggestion; isActive: boolean; onRate: (id: string, r: number, reason?: FeedbackReason) => void }) {
  const t = useTexts();
  // A rating of 3 or below requires a reason before it's sent (backend §7.1) —
  // hold the star click here and ask, rather than submitting immediately.
  const [pendingRating, setPendingRating] = useState<number | null>(null);

  function handleStarClick(r: number) {
    if (r <= 3) { setPendingRating(r); return; }
    setPendingRating(null);
    onRate(s.id, r);
  }

  function handleReasonPick(reason: FeedbackReason) {
    if (pendingRating === null) return;
    onRate(s.id, pendingRating, reason);
    setPendingRating(null);
  }

  return (
    <section className={`mg-feed-item${isActive ? ' active' : ''}`}>
      <ProductImage src={s.image_url} alt={s.title} category={s.category} />
      <div className="mg-feed-content">
        {s.rating === null ? (
          <span className="mg-feed-badge">{t.myGifts.forYou}</span>
        ) : (
          <span className="mg-feed-badge rated">
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check</span>
            {t.myGifts.rated}
          </span>
        )}
        <h2 className="mg-feed-title">{s.title}</h2>
        {s.description && <p className="mg-feed-desc">{s.description}</p>}
        {s.category && <span className="mg-feed-category">{s.category}</span>}

        <div className="mg-feed-rating-area">
          <p>{s.rating === null ? t.myGifts.rate : t.myGifts.youRated(s.rating)}</p>
          <StarRating value={pendingRating ?? s.rating} big onChange={handleStarClick} />
          {pendingRating !== null && (
            <div className="mg-feedback-reasons">
              <p>{t.myGifts.whatMissed}</p>
              <div className="mg-feedback-reason-chips">
                {REASONS.map(reason => (
                  <button key={reason} type="button" className="mg-feedback-reason-chip" onClick={() => handleReasonPick(reason)}>
                    {t.myGifts.reasons[reason]}
                  </button>
                ))}
              </div>
            </div>
          )}
          {s.source_url ? (
            <a className="mg-feed-search" href={s.source_url} target="_blank" rel="noopener noreferrer">
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>open_in_new</span>
              {t.feed.viewProduct}
            </a>
          ) : s.search_query && (
            <a
              className="mg-feed-search"
              href={`https://www.google.com/search?q=${encodeURIComponent(s.search_query)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>search</span>
              {t.feed.searchGoogle}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function EndOfFeed({ onRefresh, refreshing }: { onRefresh: () => void; refreshing: boolean }) {
  const t = useTexts();
  return (
    <section className="mg-feed-item mg-feed-end">
      <span className="material-symbols-outlined mg-feed-end-icon">check_circle</span>
      <h2>{t.myGifts.seenAll}</h2>
      <p>{t.myGifts.moreLater}</p>
      <button className="btn-filled" onClick={onRefresh} disabled={refreshing}>
        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>refresh</span>
        {refreshing ? t.myGifts.checking : t.myGifts.refresh}
      </button>
    </section>
  );
}

function EmptyState() {
  const t = useTexts();
  return (
    <div className="mg-empty">
      <span className="material-symbols-outlined mg-empty-icon">card_giftcard</span>
      <h2>{t.myGifts.emptyTitle}</h2>
      <p>{t.myGifts.emptyText}</p>
    </div>
  );
}

export default function MyGiftsPage() {
  const t = useTexts();
  const [suggestions, setSuggestions] = useState<SelfSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const feedRef = useRef<HTMLDivElement>(null);

  function loadSuggestions() {
    return api.selfRecommendations.list().then(data => {
      setSuggestions(data);
    }).catch(err => {
      logger.error('Load self suggestions failed', err);
    });
  }

  useEffect(() => {
    loadSuggestions().finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const container = feedRef.current;
    if (!container) return;
    const items = Array.from(container.querySelectorAll<HTMLElement>('.mg-feed-item'));
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.find(e => e.isIntersecting);
        if (visible) setActiveIndex(items.indexOf(visible.target as HTMLElement));
      },
      { root: container, threshold: 0.6 },
    );
    items.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [suggestions, loading]);

  async function handleRate(id: string, rating: number, reason?: FeedbackReason) {
    setSuggestions(prev => prev.map(s => s.id === id ? { ...s, rating } : s));
    try {
      await api.selfRecommendations.rate(id, rating, reason);
    } catch (err) {
      logger.error('Rate failed', err);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    await loadSuggestions();
    setRefreshing(false);
  }

  function scrollToIndex(idx: number) {
    const container = feedRef.current;
    if (!container) return;
    const items = container.querySelectorAll<HTMLElement>('.mg-feed-item');
    items[idx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const dotCount = suggestions.length + 1; // + the end-of-feed card

  useShellConfig({ fullBleed: true });

  return (
    <>
      {loading ? (
        <div className="ai-loader" style={{ paddingTop: 80 }}>
          <div className="ai-loader-dots"><span /><span /><span /></div>
          <p className="ai-loader-text">{t.common.loading}</p>
        </div>
      ) : suggestions.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="mg-feed-wrap">
          <div className="mg-feed hide-scrollbar" ref={feedRef}>
            {suggestions.map((s, i) => <FeedCard key={s.id} s={s} isActive={i === activeIndex} onRate={handleRate} />)}
            <EndOfFeed onRefresh={handleRefresh} refreshing={refreshing} />
          </div>

          {/* Rendered as a sibling of the scrolling feed (not inside it) so it
              stays put on screen instead of scrolling away with the cards. */}
          {dotCount > 1 && (
            <div className="mg-feed-dots">
              {Array.from({ length: dotCount }).map((_, i) => (
                <div key={i} className={`mg-feed-dot${i === activeIndex ? ' active' : ''}`} />
              ))}
            </div>
          )}

          {/* Desktop-only up/down navigation — mobile keeps plain touch/scroll swiping */}
          {dotCount > 1 && (
            <div className="mg-feed-nav">
              <button
                type="button"
                className="mg-feed-nav-btn"
                onClick={() => scrollToIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
                title={t.myGifts.previous}
              >
                <span className="material-symbols-outlined">keyboard_arrow_up</span>
              </button>
              <button
                type="button"
                className="mg-feed-nav-btn"
                onClick={() => scrollToIndex(activeIndex + 1)}
                disabled={activeIndex === dotCount - 1}
                title={t.myGifts.next}
              >
                <span className="material-symbols-outlined">keyboard_arrow_down</span>
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
