/** Number of quiet background tones in styles/look.css (.tone-0 … .tone-5). */
const TONE_COUNT = 6;

/** The same person / category always gets the same tone. */
export function toneFor(seed: string | null | undefined): string {
  if (!seed) return 'tone-0';
  const sum = seed.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return `tone-${sum % TONE_COUNT}`;
}

/** Name pattern, icon, tone. */
const CATEGORIES: [RegExp, string, number][] = [
  [/ספר|קריאה/, 'menu_book', 2],
  [/מוזיק/, 'headphones', 1],
  [/טכנולוג|גאדג/, 'devices', 1],
  [/קפה/, 'coffee_maker', 0],
  [/בישול|מטבח|אוכל/, 'skillet', 0],
  [/ספורט/, 'sports_tennis', 3],
  [/טיול|אתגר/, 'hiking', 3],
  [/גינ|צמח/, 'potted_plant', 3],
  [/אמנ|אומנ|סדנ/, 'palette', 4],
  [/הופע|חווי/, 'confirmation_number', 4],
  [/גיימ|משחק/, 'stadia_controller', 4],
  [/אופנ|תיק/, 'shopping_bag', 2],
];

const matchCategory = (category: string | null | undefined) => CATEGORIES.find(([re]) => re.test(category ?? ''));

export function toneForCategory(category: string | null | undefined): string {
  const match = matchCategory(category);
  return match ? `tone-${match[2]}` : toneFor(category);
}

/** Stands in for the product when the retailer gave us no photo. */
export function iconForCategory(category: string | null | undefined): string {
  return matchCategory(category)?.[1] ?? 'featured_seasonal_and_gifts';
}
