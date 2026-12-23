import { useId } from 'react';

/**
 * The present that stars across the app. Idles with a little hop; the lid
 * lifts on hover of any `.gift-host` ancestor and flies off when `open`.
 */
export default function GiftBox({ open = false, className = '' }: { open?: boolean; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`gift-box${open ? ' open' : ''} ${className}`} viewBox="0 0 300 320" aria-hidden="true">
      <defs>
        <pattern id={`${id}p`} width="34" height="34" patternUnits="userSpaceOnUse">
          <rect width="34" height="34" fill="#ffd21f" />
          <circle cx="9" cy="9" r="5" fill="#ff8a1f" /><circle cx="26" cy="26" r="5" fill="#ff8a1f" />
        </pattern>
        <clipPath id={`${id}c`}><rect x="46" y="150" width="208" height="150" rx="14" /></clipPath>
      </defs>
      <ellipse className="gift-box-shadow" cx="150" cy="304" rx="116" ry="11" />
      <g className="gift-box-all">
        {/* what's hiding inside */}
        <g className="gift-box-toys">
          <path className="toy t1" d="M104 176 l9 19 21 3 -15 14 4 21 -19 -10 -19 10 4 -21 -15 -14 21 -3 Z" fill="#fff" />
          <path className="toy t2" d="M196 226 C166 206 164 184 180 180 C189 178 195 185 196 191 C197 185 203 178 212 180 C228 184 226 206 196 226 Z" fill="#ff5fa8" />
          <circle className="toy t3" cx="150" cy="190" r="17" fill="#2546f0" />
        </g>
        {/* body */}
        <g clipPath={`url(#${id}c)`}>
          <rect x="46" y="150" width="208" height="150" fill={`url(#${id}p)`} />
          <rect x="46" y="150" width="62" height="150" fill="#7a2a00" opacity=".16" />
          <rect x="46" y="150" width="208" height="16" fill="#7a2a00" opacity=".22" />
          <rect x="132" y="150" width="36" height="150" fill="#ff5fa8" />
          <rect x="132" y="150" width="11" height="150" fill="#d93484" />
        </g>
        {/* lid and bow */}
        <g className="gift-box-lid">
          <rect x="32" y="112" width="236" height="46" rx="12" fill="#ffd21f" />
          <path d="M44 112 h50 v46 h-50 a12 12 0 0 1 -12 -12 v-22 a12 12 0 0 1 12 -12 Z" fill="#e5a800" />
          <rect x="132" y="112" width="36" height="46" fill="#ff5fa8" />
          <rect x="132" y="112" width="11" height="46" fill="#d93484" />
          <path d="M150 112 C126 52 62 34 52 66 C43 98 100 118 150 114 Z" fill="#ff5fa8" />
          <path d="M150 112 C174 52 238 34 248 66 C257 98 200 118 150 114 Z" fill="#ff85be" />
          <path d="M136 104 C116 76 82 62 74 74 C68 88 100 104 136 106 Z" fill="#b81c69" />
          <path d="M164 104 C184 76 218 62 226 74 C232 88 200 104 164 106 Z" fill="#d93484" />
          <rect x="130" y="88" width="40" height="34" rx="13" fill="#ffa6d0" />
        </g>
      </g>
    </svg>
  );
}
