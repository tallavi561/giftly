import { useEffect, useState } from 'react';

/**
 * Wrapping paper laid over a gift card. It stays shut until the card is first
 * scrolled to, then the bow drops and the paper parts to reveal the gift.
 */
export default function Unwrap({ active, wrap }: { active: boolean; wrap: string }) {
  const [opened, setOpened] = useState(false);
  useEffect(() => { if (active) setOpened(true); }, [active]);
  return (
    <div className={`unwrap${opened ? ' opened' : ''}`} aria-hidden="true">
      <div className={`unwrap-half right ${wrap}`} />
      <div className={`unwrap-half left ${wrap}`} />
      <svg className="unwrap-bow" viewBox="0 0 220 130">
        <path d="M110 66 C80 4 12 -6 6 36 C2 78 60 90 110 72 Z" fill="var(--rib)" />
        <path d="M110 66 C140 4 208 -6 214 36 C218 78 160 90 110 72 Z" fill="var(--rib)" />
        <path d="M96 62 C74 34 40 24 32 38 C28 54 62 66 96 66 Z M124 62 C146 34 180 24 188 38 C192 54 158 66 124 66 Z" fill="#3d0a1f" opacity=".3" />
        <path d="M100 76 L56 128 L80 120 L90 130 L112 80 Z M120 76 L164 128 L140 120 L130 130 L108 80 Z" fill="var(--rib)" />
        <rect x="90" y="46" width="40" height="38" rx="14" fill="var(--rib)" stroke="#3d0a1f" strokeOpacity=".25" strokeWidth="3" />
      </svg>
    </div>
  );
}
