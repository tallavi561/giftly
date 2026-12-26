// The profile and setup screens, with the form fields they share with contacts.

export const fields = {
  birthDate: 'תאריך לידה',
  gregorian: 'לועזי',
  hebrew: 'עברי',
  day: 'יום',
  month: 'חודש',
  year: 'שנה',
  scrollForBirthDate: 'גללו לבחירת תאריך הלידה',
  city: 'עיר',
  cityPlaceholder: 'תל אביב',
  country: 'מדינה',
  countryPlaceholder: 'ישראל',
  relationshipStatus: 'מצב משפחתי',
  children: 'ילדים',
  yes: 'כן',
  no: 'לא',
  religion: 'דת',
  gender: 'מגדר',
  fullName: 'שם מלא',
  bio: 'קצת עליי (Bio)',
};

export const avatar = {
  /** Its first letter stands in for a portrait before a name was typed. */
  placeholderName: 'א',
  upload: 'העלאה',
  illustrated: 'מאויר',
  silhouette: 'צללית',
  photoDescription: 'בחר תמונה מהגלריה שלך',
  illustratedDescription: 'אווטאר מאויר על סמך הפרטים שהזנת',
  silhouetteDescription: 'אייקון גנרי, ללא תמונה אישית',
  uploading: 'מעלה תמונה...',
  uploadFailed: (reason: string) => `העלאת התמונה נכשלה: ${reason}`,
};

export const profile = {
  title: 'עריכת פרופיל',
  intro: 'עדכן את הפרטים האישיים שלך כדי לשפר את החוויה',
  nickname: 'כינוי (מזהה ייחודי)',
  interests: 'תחביבים ותחומי עניין',
  bioPlaceholder: 'כמה מילים על עצמך...',
  privacy: 'רמת פרטיות',
  privacyOptions: {
    public: { label: 'פתוח', description: 'כולם יכולים לשמור אותך' },
    approval: { label: 'מחייב אישור', description: 'כל בקשה מחייבת אישורך' },
    password: { label: 'סיסמה', description: 'רק עם קוד גישה' },
  },
  save: 'שמירת שינויים',
};

export const setup = {
  /** Two parts of one heading: the second must not break across lines. It is a
   *  list so that the page keeps the same text nodes as before. */
  welcome: (brand: string): [string, string[]] => ['ברוכים הבאים', ['ל-', brand]],
  intro: 'בואו נכיר אתכם קצת יותר כדי שנוכל להציע את המתנות המושלמות.',
  photoSection: 'תמונת פרופיל',
  basicsSection: 'פרטים בסיסיים',
  locationSection: 'מיקום ותקציר',
  interestsSection: 'תחומי עניין',
  interestsHint: 'נוסיף תחומי עניין כדי שה-AI שלנו יוכל להציע מתנות מדויקות יותר.',
  privacySection: 'הגדרות פרטיות פרופיל',
  privacyOptions: {
    public: { label: 'ציבורי', description: 'כולם יכולים למצוא ולשמור אותך' },
    approval: { label: 'מחייב אישור (מומלץ)', description: 'כל בקשה מחייבת את אישורך' },
    password: { label: 'מוגן סיסמה', description: 'רק מי שיודע את הסיסמה יוכל לשמור אותך' },
  },
  fullName: 'שם מלא *',
  fullNamePlaceholder: 'לדוגמה: ישראל ישראלי',
  nickname: 'כינוי ייחודי *',
  bioPlaceholder: 'ספר/י לנו על עצמך...',
  accessCode: 'קוד גישה',
  accessCodePlaceholder: 'הגדר קוד',
  accessCodeConfirm: 'אימות קוד',
  accessCodeConfirmPlaceholder: 'חזור על הקוד',
  accessCodeMissing: 'יש להגדיר קוד גישה',
  accessCodeMismatch: 'קודי הגישה אינם תואמים',
  submit: 'כניסה לאפליקציה',
};
