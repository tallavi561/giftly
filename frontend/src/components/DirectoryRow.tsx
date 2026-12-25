import type { ReactNode } from 'react';
import { useDirectionIcons } from '../i18n/index.js';

/** One person or group in a clean, tappable list. */
export default function DirectoryRow({ name, note, onClick, children }: {
  name: string; note?: string | null; onClick: () => void; children: ReactNode;
}) {
  const icons = useDirectionIcons();
  return (
    <button type="button" className="directory-row" onClick={onClick}>
      {children}
      <span className="directory-text">
        <strong>{name}</strong>
        {note && <span>{note}</span>}
      </span>
      <span className="material-symbols-outlined directory-arrow" aria-hidden="true">{icons.forward}</span>
    </button>
  );
}
