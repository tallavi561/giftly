import { useEffect, useState } from 'react';
import { iconForCategory, toneForCategory } from '../lib/tones.js';

/**
 * A product photo, or a toned tile with a category icon when there's no photo.
 * Photos are hotlinked from retailers, so a dead link falls back to the tile too.
 */
export default function ProductImage({ src, alt = '', category }: { src?: string | null; alt?: string; category?: string | null }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const showPhoto = !!src && !failed;
  return (
    <div className={`product-image ${showPhoto ? '' : toneForCategory(category)}`}>
      {showPhoto
        ? <img src={src} alt={alt} onError={() => setFailed(true)} />
        : <span className="material-symbols-outlined" aria-hidden="true">{iconForCategory(category)}</span>}
    </div>
  );
}
