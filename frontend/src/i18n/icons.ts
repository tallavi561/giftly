/** Material Symbols names for arrows, which point the other way in the other direction. */
export function directionIcons(direction: 'rtl' | 'ltr') {
  const rtl = direction === 'rtl';
  return {
    /** Back to the previous screen or month. */
    back: rtl ? 'chevron_right' : 'chevron_left',
    /** On to the next month or page. */
    next: rtl ? 'chevron_left' : 'chevron_right',
    /** The arrow on a row or button that leads somewhere. */
    forward: rtl ? 'arrow_back' : 'arrow_forward',
  };
}
