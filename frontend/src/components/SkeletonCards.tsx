import { useTexts } from '../i18n/index.js';
/** Placeholder cards shown while a list loads, in place of a bare "loading" line. */
export default function SkeletonCards({ count = 4, hero = false }: { count?: number; hero?: boolean }) {
  const t = useTexts();
  return (
    <div role="status" aria-label={t.common.loading}>
      {hero && <div className="skeleton skeleton-hero" />}
      <div className="contacts-list">
        {Array.from({ length: count }).map((_, i) => <div key={i} className="skeleton skeleton-card" />)}
      </div>
    </div>
  );
}
