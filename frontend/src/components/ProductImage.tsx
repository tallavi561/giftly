import { iconForCategory, toneForCategory } from '../lib/tones.js';

/** A product photo, or a toned tile with a category icon when there's no photo. */
export default function ProductImage({ src, alt = '', category }: { src?: string | null; alt?: string; category?: string | null }) {
  return (
    <div className={`product-image ${src ? '' : toneForCategory(category)}`}>
      {src
        ? <img src={src} alt={alt} />
        : <span className="material-symbols-outlined" aria-hidden="true">{iconForCategory(category)}</span>}
    </div>
  );
}
