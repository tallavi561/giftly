import type { ReactNode } from 'react';

/** One person or group in a clean, tappable list. */
export default function DirectoryRow({ name, note, onClick, children }: {
  name: string; note?: string | null; onClick: () => void; children: ReactNode;
}) {
  return (
    <button type="button" className="directory-row" onClick={onClick}>
      {children}
      <span className="directory-text">
        <strong>{name}</strong>
        {note && <span>{note}</span>}
      </span>
      <span className="material-symbols-outlined directory-arrow" aria-hidden="true">arrow_back</span>
    </button>
  );
}
