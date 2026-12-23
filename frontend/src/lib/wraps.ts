/** Number of wrapping papers defined in styles/celebrate.css (.wrap-0 … .wrap-5). */
const WRAP_COUNT = 6;

/** The same person / category always gets the same wrapping paper. */
export function wrapFor(seed: string | null | undefined): string {
  if (!seed) return 'wrap-0';
  const sum = seed.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return `wrap-${sum % WRAP_COUNT}`;
}
