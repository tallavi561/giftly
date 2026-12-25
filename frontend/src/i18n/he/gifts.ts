// Home, gift feeds and the page a contact request leads to.

export const home = {
  title: 'האירועים הקרובים',
  noContacts: 'עדיין אין אנשי קשר — הוסף אנשי קשר ואירועים כדי לראות כאן מה קרוב.',
  noUpcoming: 'אין אירועים קרובים כרגע.',
  inDays: (days: number) => `בעוד ${days} ימים`,
  inMonths: (months: number) => `עוד ${months} חודשים`,
  findGifts: 'חפש מתנות מותאמות',
  newSuggestions: (count: number) => `יש לך ${count} הצעות חדשות ב"הצעות בשבילי"`,
  rateThem: 'דרג אותן כדי לעזור למנוע ההמלצות להכיר אותך טוב יותר',
  dealsTitle: 'מבצעים שווים לאירועים קדימה',
  dealsIntro: 'קונים עכשיו בזול ושומרים לאירועים עתידיים',
  dealDetails: 'לפרטים ורכישה',
  quickIdeas: 'רעיונות מהירים',
  soon: 'בקרוב',
  popularGifts: 'מתנות פופולריות',
  experiences: 'חוויות ובילויים',
  underPrice: 'עד ₪150',
  comingUp: 'בקרוב ביומן',
  showAll: 'הצג הכל',
};

export const feed = {
  viewProduct: 'לצפייה במוצר',
  searchGoogle: 'חפש ב-Google',
};

export const findGift = {
  match: (percent: number) => `${percent}% התאמה`,
  notFit: 'לא מתאים',
  fit: 'מתאים!',
  endTitle: 'אלה כל ההצעות להיום',
  noMoreForContact: 'אין עוד הצעות זמינות כרגע לאיש הקשר הזה — נסה שוב מאוחר יותר.',
  canLoadMore: 'אפשר לטעון עוד הצעות מהרשימה המדורגת.',
  more: 'עוד הצעות',
  giftFor: (name: string) => `מתנה עבור ${name}`,
  noEvents: (name: string) =>
    `${name ? `ל${name} אין עדיין אירועים` : 'אין עדיין אירועים'} — הוסף אירוע כדי לקבל המלצות מתנה.`,
  toProfile: 'לפרופיל',
  searching: 'ה-AI מחפש מתנות מושלמות...',
};

export const myGifts = {
  reasons: {
    WRONG_CONCEPT: 'הכיוון לא מתאים לי',
    WRONG_PRODUCT: 'הרעיון בסדר, המוצר הזה לא',
    TOO_GENERIC: 'לא מספיק מיוחד',
  },
  forYou: 'הצעה בשבילך',
  rated: 'דורג',
  rate: 'דרג את ההצעה',
  youRated: (stars: number) => `דירגת ב-${stars} כוכבים`,
  whatMissed: 'מה בעיקר לא התאים?',
  seenAll: 'ראית הכל!',
  moreLater: 'הצעות חדשות מתווספות מדי פעם על סמך הפרופיל שלך — בדוק שוב בקרוב.',
  checking: 'בודק...',
  refresh: 'רענן',
  emptyTitle: 'כמעט שם...',
  emptyText: 'ה-AI שלנו עובד קשה כדי להכיר אותך טוב יותר. ברגע שנסיים לנתח את הפרופיל שלך, המלצות אישיות ומדויקות יופיעו כאן.',
  previous: 'הקודם',
  next: 'הבא',
};

export const approveRequest = {
  toHome: 'לדף הבית',
  toDashboard: 'לדשבורד שלי',
  errorTitle: 'משהו השתבש',
  notFound: 'הבקשה לא נמצאה — ייתכן שכבר טופלה או שהקישור פג תוקף.',
  failed: 'אירעה שגיאה בטיפול בבקשה. נסה שוב מהאפליקציה.',
  approvedTitle: 'הבקשה אושרה!',
  approvedText: 'האיש קשר נוסף לשתי הרשימות — גם אצלם וגם אצלך. תוכלו כעת לקבל המלצות מתנה זה עבור זה.',
  rejectedTitle: 'הבקשה נדחתה',
  rejectedText: 'הבקשה נדחתה בהצלחה. לא יישמר עליך שום מידע אצלם.',
  lostTitle: 'הגעת לכאן בטעות',
  lostText: 'השתמש בקישור שנשלח אליך במייל כדי לאשר או לדחות בקשת חיבור.',
  privacy: 'הפרטיות שלך תמיד בשליטתך',
};
