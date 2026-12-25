import ProductImage from './ProductImage.js';

interface MosaicItem { src?: string | null; category?: string | null }
const FALLBACK: MosaicItem[] = [{ category: 'קפה' }, { category: 'גינון' }, { category: 'ספרים' }];

/** Three products arranged as a still life — this is where a page gets its color. */
export default function ProductMosaic({ items = [] }: { items?: MosaicItem[] }) {
  const shown = [...items, ...FALLBACK].slice(0, 3);
  return (
    <div className="mosaic" aria-hidden="true">
      {shown.map((it, i) => <ProductImage key={i} src={it.src} category={it.category} />)}
    </div>
  );
}
