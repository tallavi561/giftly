import type { ReactNode } from 'react';
import { wrapFor } from '../lib/wraps.js';

/** A person or group as a wrapped parcel: own paper, ribbon, and a name label. */
export default function Parcel({ seed, name, note, onClick, children }: {
  seed: string; name: string; note?: string | null; onClick: () => void; children: ReactNode;
}) {
  return (
    <button type="button" className={`parcel ${wrapFor(seed)}`} onClick={onClick}>
      <span className="parcel-face">{children}</span>
      <span className="parcel-label">
        <strong>{name}</strong>
        {note && <span>{note}</span>}
      </span>
    </button>
  );
}
