import type { AuthErrorKind } from '../../lib/authErrors.js';

// Texts of the sign-in and new password screens.

export const authErrors: Record<AuthErrorKind, string> = {
  cancelled: 'הכניסה עם Google בוטלה. אפשר לנסות שוב, או להיכנס עם מייל וסיסמה.',
  googleUnavailable: 'הכניסה עם Google לא זמינה כרגע. בינתיים אפשר להיכנס עם מייל וסיסמה.',
  googleEmailUnverified: 'כתובת המייל בחשבון Google עוד לא אומתה. יש לאמת אותה ב-Google ולנסות שוב, או להיכנס עם מייל וסיסמה.',
  network: 'אין חיבור לשרת. כדאי לבדוק את האינטרנט ולנסות שוב.',
  linkExpired: 'הקישור מהמייל כבר לא בתוקף, או שכבר השתמשו בו. אפשר לנסות להתחבר, או להירשם שוב כדי לקבל קישור חדש.',
  invalidCredentials: 'המייל או הסיסמה לא נכונים. אפשר לנסות שוב, או ללחוץ על "שכחתי סיסמה".',
  emailNotConfirmed: 'יש לאשר את כתובת המייל לפני ההתחברות. שלחנו קישור לתיבת הדואר שלך.',
  userExists: 'כבר יש חשבון עם המייל הזה. אפשר לעבור ל"התחברות".',
  signupClosed: 'ההרשמה סגורה כרגע. אפשר לנסות שוב מאוחר יותר.',
  weakPassword: 'הסיסמה חלשה מדי. כדאי לבחור סיסמה ארוכה יותר, עם אותיות ומספרים.',
  samePassword: 'זו הסיסמה הקודמת שלך. יש לבחור סיסמה אחרת.',
  sessionExpired: 'עבר יותר מדי זמן. יש לבקש קישור חדש ולנסות שוב.',
  rateLimited: 'היו יותר מדי ניסיונות. כדאי לחכות כמה דקות ולנסות שוב.',
  unknown: 'משהו השתבש והכניסה לא הושלמה. אפשר לנסות שוב.',
};

export const login = {
  signInTab: 'התחברות',
  signUpTab: 'הרשמה',
  email: 'דואר אלקטרוני',
  emailPlaceholder: 'הכנס אימייל',
  password: 'סיסמה',
  passwordPlaceholder: 'הכנס סיסמה',
  confirmPassword: 'אימות סיסמה',
  confirmPasswordPlaceholder: 'חזור על הסיסמה',
  forgotPassword: 'שכחתי סיסמה?',
  submitSignIn: 'כניסה',
  submitSignUp: 'הרשמה',
  google: 'המשך עם Google',
  googleLoading: 'עוברים ל-Google...',
  orWithEmail: 'או עם מייל וסיסמה',
  mismatch: 'הסיסמאות אינן תואמות',
  confirmationSent: 'נשלח מייל אימות — בדוק את תיבת הדואר שלך',
  emailNotConfirmed: 'יש לאשר את כתובת המייל לפני ההתחברות — בדוק את תיבת הדואר שלך',
  emailMissing: 'הזן קודם את כתובת האימייל שלך למעלה',
  resetSent: 'נשלח אליך מייל לאיפוס הסיסמה',
};

export const newPassword = {
  title: 'בחירת סיסמה חדשה',
  intro: 'אחרי השמירה נכנסים עם הסיסמה החדשה.',
  password: 'סיסמה חדשה',
  confirm: 'שוב, כדי לוודא',
  mismatch: 'הסיסמאות אינן תואמות',
  save: 'שמירת הסיסמה',
  saving: 'שומרים...',
  saveFailed: 'הסיסמה לא נשמרה. אפשר לנסות שוב.',
  savedTitle: 'הסיסמה נשמרה',
  savedIntro: 'בפעם הבאה אפשר להיכנס איתה.',
  savedSignedOutIntro: 'בינתיים התנתקת במקום אחר. עכשיו אפשר להיכנס עם הסיסמה החדשה.',
  continue: 'המשך לאתר',
  toLogin: 'מעבר לכניסה',
  offlineTitle: 'אין חיבור לשרת',
  offlineIntro: 'לא הצלחנו לפתוח את הקישור. כדאי לבדוק את האינטרנט ולנסות שוב.',
  retry: 'לנסות שוב',
  expiredTitle: 'הקישור כבר לא בתוקף',
  expiredIntro: 'קישור לבחירת סיסמה עובד פעם אחת ולזמן קצר. כאן אפשר לבקש קישור חדש במייל.',
  email: 'דואר אלקטרוני',
  sendLink: 'שליחת קישור חדש',
  sending: 'שולחים...',
  linkSent: 'שלחנו קישור חדש. כדאי לבדוק את תיבת הדואר, וגם את הספאם.',
  backToLogin: 'חזרה למסך הכניסה',
};

export const passwordToggle = { show: 'הצגת הסיסמה', hide: 'הסתרת הסיסמה' };
