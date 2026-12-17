import { cities, cityById } from "@/data/cities";
import { CBS, indicators } from "@/data/measured";
import { ecologicalDimensions, socialDimensions } from "@/data/dimensions";
import { analyze, overshootOf, shortfallOf } from "@/lib/insight";
import { bestAllocation } from "@/lib/scenario";

/** ארבע רמות ידע: עובדה, פרשנות, השערה, דמיון */
export type Level = "fact" | "read" | "guess" | "dream";
export const levelNames: Record<Level, string> = { fact: "עובדה", read: "פרשנות", guess: "השערה", dream: "דמיון" };

export type WorkType = "story" | "paper" | "essay" | "art";
export const workTypes: { id: WorkType; name: string; verb: string; engine: string }[] = [
  { id: "story", name: "כתבה", verb: "מספרת", engine: "תחקיר" },
  { id: "paper", name: "מאמר", verb: "מכריע", engine: "ניתוח" },
  { id: "essay", name: "מסה", verb: "שואלת", engine: "חקירה רעיונית" },
  { id: "art", name: "יצירה", verb: "ממציאה", engine: "דמיון מבוסס" },
];

export interface Source {
  id: string;
  title: string;
  url?: string;
}

export const sources: Record<string, Source> = {
  rockstrom: { id: "rockstrom", title: "Rockström et al., A safe operating space for humanity, Nature 461, 472–475 (2009)", url: "https://www.nature.com/articles/461472a" },
  oxfam: { id: "oxfam", title: "Raworth, A Safe and Just Space for Humanity: Can we live within the doughnut?, Oxfam Discussion Paper (2012)", url: "https://www.oxfam.org/en/research/safe-and-just-space-humanity" },
  book: { id: "book", title: "Raworth, Doughnut Economics: Seven Ways to Think Like a 21st-Century Economist (2017)" },
  amsterdam: { id: "amsterdam", title: "Amsterdam City Doughnut, Doughnut Economics Action Lab (2020)", url: "https://doughnuteconomics.org/stories/1" },
  circle: { id: "circle", title: "The Amsterdam City Doughnut: A Tool for Transformative Action, Circle Economy (8.4.2020)", url: "https://circle-economy.com/insights/the-amsterdam-city-doughnut-a-tool-for-transformative-action" },
  app: { id: "app", title: "נתוני האפליקציה: מדידות הלמ\"ס בחלק מהממדים של ערי ישראל, והערכות בשאר. הפירוט בדף המקורות" },
  "ashdod-climate": { id: "ashdod-climate", title: "עיריית אשדוד, המאיץ להיערכות לשינויי האקלים: מסמך הערכת המצב (דצמבר 2021), סעיף 1.3, עמ' 24", url: "https://www.gov.il/files/Sviva/authorities/ashdod.pdf" },
  cbs: { id: "cbs", title: `${CBS.title}. ${CBS.detail}`, url: CBS.url },
};

export interface Block {
  /** כותרת ביניים */
  h?: string;
  /** פסקה */
  t?: string;
  level?: Level;
  src?: string;
  /** שורת תובנה במרקר */
  mark?: boolean;
  /** שורות שיר */
  verse?: string[];
}

export interface Work {
  id: string;
  type: WorkType;
  title: string;
  /** השאלה או נקודת המוצא, בשורה אחת */
  lead: string;
  blocks: Block[];
  sources: string[];
  /** התוצר שממנו התפתח */
  derivedFrom?: string;
  /** מד ודאות, למאמר בלבד */
  certainty?: { label: "מבוסס" | "סביר" | "לא מוכרע"; note: string };
}

/* כל המספרים בטקסטים מחושבים מהנתונים, כדי שלא יתיישנו כשהנתונים מתעדכנים */
const rows = cities.map((c) => {
  const r = analyze(c.values, c.nameHe, c.measured.map((m) => m.dim));
  return { c, gap: r.totalGap, saved: r.totalGap - bestAllocation(c.values).gap, r };
});
const by = (id: string) => rows.find((x) => x.c.id === id)!;
const sorted = [...rows].sort((a, b) => a.gap - b.gap);
const closest = sorted[0];
const farthest = sorted[sorted.length - 1];
const v = (city: string, dim: string) => cityById(city)!.values[dim];
const raw = (indicator: string, city: string) => indicators.find((i) => i.id === indicator)!.by[city] as number;
const gapOf = (ring: string, x: number) => (ring === "social" ? shortfallOf(x) : overshootOf(x));
const sharedSocial = socialDimensions.filter((d) => cities.every((c) => gapOf(d.ring, c.values[d.id]) > 0));
const sharedEco = ecologicalDimensions.filter((d) => cities.every((c) => gapOf(d.ring, c.values[d.id]) > 0));
const names = (xs: { nameHe: string }[]) => xs.map((x) => x.nameHe).join(", ");
const minSaved = Math.min(...rows.map((x) => x.saved));
const maxSaved = Math.max(...rows.map((x) => x.saved));
const ta = by("tel-aviv");
const bs = by("beer-sheva");
const ash = by("ashdod");
const ams = by("amsterdam");

export const works: Work[] = [
  {
    id: "story-drawing",
    type: "story",
    title: "הציור שהפך את הכלכלה לעיגול",
    lead: "איך שני עיגולים החליפו את קו הצמיחה.",
    blocks: [
      { h: "2009: תקרה" },
      { level: "fact", src: "rockstrom", t: "ב-2009 פרסמה קבוצת חוקרים בהובלת יוהאן רוקסטרום מאמר ב-Nature שהגדיר תשעה גבולות פלנטריים: מרחב פעולה בטוח לאנושות." },
      { level: "read", t: "זו הייתה תקרה בלבד. הציור אמר עד היכן מותר להגיע, ולא אמר מי נשאר בלי כלום." },
      { h: "2012: רצפה" },
      { level: "fact", src: "oxfam", t: "ב-2012 פרסמה קייט רוורת' נייר דיון ב-Oxfam ששמו A Safe and Just Space for Humanity. היא הוסיפה לגבולות הפלנטריים גבולות חברתיים, והמרחב שביניהם קיבל את השם דונט." },
      { level: "fact", src: "oxfam", t: "הנייר עצמו מציין שהוא מציג מסגרת מושגית, ולא ממצאים אמפיריים." },
      { h: "2017: ספר" },
      { level: "fact", src: "book", t: "ב-2017 יצא הספר Doughnut Economics, והציור עבר מנייר דיון למדף." },
      { h: "ההקשר" },
      { level: "read", t: "הפרט המפתיע הוא שהחידוש לא היה נתון חדש, אלא צורה חדשה. אותם מדדים, מסודרים בעיגול במקום בקו, שואלים שאלה אחרת: לא כמה גדלנו, אלא האם אנחנו בפנים." },
      { mark: true, t: "צורה חדשה שואלת שאלה חדשה." },
      { h: "שאלה פתוחה" },
      { t: "אם הדונט הוא מסגרת מושגית, מה קורה כשמנסים למדוד בו עיר אחת, עם מספרים?" },
    ],
    sources: ["rockstrom", "oxfam", "book"],
  },
  {
    id: "story-amsterdam",
    type: "story",
    title: "8 באפריל 2020: עיר מקבלת דיוקן",
    lead: "היום שבו הדונט ירד מכדור הארץ לעיר אחת.",
    blocks: [
      { h: "הרגע" },
      { level: "fact", src: "circle", t: "ב-8 באפריל 2020 הושק הדונט העירוני של אמסטרדם, שהופך את הרעיון העולמי לכלי פעולה בעיר אחת." },
      { level: "fact", src: "amsterdam", t: "הדיוקן הוכן בזמן הסגר של הקורונה." },
      { h: "מי צייר" },
      { level: "fact", src: "circle", t: "הוא פותח במשך שנה, בשיתוף בין Doughnut Economics Action Lab, Circle Economy, Biomimicry 3.8 ו-C40." },
      { h: "איך מסתכלים" },
      { level: "fact", src: "amsterdam", t: "הדיוקן בוחן את העיר בארבע עדשות: חברתית ואקולוגית, מקומית ועולמית." },
      { level: "fact", src: "circle", t: "הוא יושב בלב האסטרטגיה המעגלית של אמסטרדם לשנים 2020 עד 2025." },
      { h: "ההקשר" },
      { level: "read", t: "ארבע העדשות הן העיקר. עיר יכולה לדאוג לתושביה ועדיין להעמיס על מקומות אחרים, והדיוקן מסרב להפריד בין השניים." },
      { mark: true, t: "דיוקן של עיר כולל גם את מה שמחוצה לה." },
      { h: "שאלה פתוחה" },
      { t: "האם אפשר לצייר דיוקן כזה לעיר בישראל, ומי אמור להחזיק את המכחול?" },
    ],
    sources: ["circle", "amsterdam"],
    derivedFrom: "story-drawing",
  },
  {
    id: "story-five",
    type: "story",
    title: "חמש ערים על שולחן אחד",
    lead: "מה רואים כשמניחים חמישה דונטים זה לצד זה.",
    blocks: [
      { h: "הרגע" },
      { t: "פותחים את דף הפתיחה. חמישה עיגולים באותו גודל, ובמרכז כל אחד מספר: כמה נקודות העיר מחוץ לדונט." },
      { h: "הסדר" },
      { level: "read", src: "app", t: `${closest.c.nameHe} ראשונה עם ${closest.gap} נקודות. ${farthest.c.nameHe} אחרונה עם ${farthest.gap}. ארבע הערים הישראליות: ${bs.gap}, ${ash.gap}, ${ta.gap}, ${by("haifa").gap}.` },
      { h: "הפרט המפתיע" },
      { level: "fact", src: "cbs", t: `לפי הלמ"ס, ב-2024 החשיפה לחלקיקים PM2.5 באשדוד הייתה ${raw("pm25", "ashdod")} כשערך היעד הוא 100, ובתל אביב ${raw("pm25", "tel-aviv")}.` },
      { level: "read", src: "app", t: `על הלוח זה נראה כך: זיהום אוויר ${v("tel-aviv", "air")} בתל אביב, ${v("ashdod", "air")} באשדוד ו-${v("beer-sheva", "air")} בבאר שבע, כשהתקרה היא 40. בתקרה האקולוגית של אשדוד ושל באר שבע זו החריגה הגדולה ביותר, והיא נמדדה ולא הוערכה.` },
      { level: "read", src: "app", t: `ועדיין הפער הכולל של תל אביב (${ta.gap}) גדול משל באר שבע (${bs.gap}). ממוצע הרצפה החברתית של תל אביב גבוה יותר (${ta.r.socialScore} מול ${bs.r.socialScore}), והיא מפסידה את היתרון בתקרה האקולוגית.` },
      { h: "ההקשר" },
      { level: "read", t: "בערי ישראל רוב הממדים מדודים והשאר הערכות, ובאמסטרדם הכול הערכה. המספרים טובים להשוואה בין ערים, ופחות טובים כציון מוחלט." },
      { mark: true, t: "אין עיר ישראלית שקרובה לדונט." },
      { h: "שאלה פתוחה" },
      { t: "אם כולן רחוקות, האם תקציב עירוני בכלל יכול לסגור את המרחק?" },
    ],
    sources: ["app", "cbs"],
    derivedFrom: "story-amsterdam",
  },
  {
    id: "paper-budget",
    type: "paper",
    title: "האם תקציב לבדו מחזיר עיר לדונט?",
    lead: "שאלת המחקר: כמה מהפער סוגרת החלוקה הטובה ביותר של אותו תקציב.",
    blocks: [
      { h: "למה זה חשוב" },
      { t: "דיון תקציב מניח שהזזת כסף בין תחומים היא המנוף העיקרי של עיר. אם ההנחה חלשה, הדיון מתנהל על השאלה הלא נכונה." },
      { h: "השיטה" },
      { level: "guess", src: "app", t: "לכל עיר נבדקו כל החלוקות של 100 אחוזי תקציב בין חמישה תחומים, בקפיצות של 5. נבחרה החלוקה שמשאירה הכי מעט נקודות מחוץ לדונט. המקדמים הם השערת כיוון, לא אומדן אמפירי." },
      { h: "הראיות" },
      { level: "read", src: "app", t: `החלוקה הטובה ביותר סוגרת בין ${minSaved} ל-${maxSaved} נקודות בלבד. באשדוד: ${ash.saved} מתוך ${ash.gap}. באמסטרדם: ${ams.saved} מתוך ${ams.gap}.` },
      { h: "ביקורת" },
      { level: "read", t: "חמשת תחומי התקציב במודל משפיעים על 12 מתוך 21 הממדים. תשעה ממדים, ובהם מזון, מים, שלום ואנרגיה, לא זזים בשום חלוקה. התוצאה נמוכה גם בגלל המודל, ולא רק בגלל העיר." },
      { h: "הסתירה" },
      { level: "read", t: "ההקצאה הממונפת מרכזת את רוב הכסף בתחום אחד, ולכן פוגעת בתחומים האחרים. היא טובה במספר אחד, ולא בהכרח טובה לעיר." },
      { h: "המסקנה" },
      { mark: true, t: "בתוך המודל: הזזת תקציב לא סוגרת את הפער." },
      { h: "מה עוד לא ידוע" },
      { t: "מה קורה כשהתקציב גדל, ולא רק זז. ומה קורה כשמוסיפים תחום שישי, שנוגע בשוויון חברתי ישירות." },
    ],
    sources: ["app"],
    derivedFrom: "story-five",
    certainty: { label: "סביר", note: "מבוסס בתוך המודל, אבל המקדמים הם השערה ולא נמדדו." },
  },
  {
    id: "paper-shared",
    type: "paper",
    title: "מה משותף לכל חמש הערים?",
    lead: "הטענה: הפערים שחוזרים בכל עיר אינם בעיה של עיר.",
    blocks: [
      { h: "למה זה חשוב" },
      { t: "פער שמופיע בעיר אחת מזמין פתרון מקומי. פער שמופיע בכולן מזמין שאלה אחרת: מי בכלל מחזיק את הידית." },
      { h: "השיטה" },
      { level: "read", src: "app", t: "נספרו הממדים שנמצאים מחוץ לדונט בכל חמש הערים בלי יוצא מן הכלל." },
      { h: "הראיות" },
      { level: "read", src: "app", t: `${sharedSocial.length + sharedEco.length} ממדים משותפים. ברצפה החברתית: ${names(sharedSocial)}. בתקרה האקולוגית: ${names(sharedEco)}.` },
      { level: "read", src: "app", t: `גם ${closest.c.nameHe}, הקרובה ביותר לדונט, נמצאת מחוץ לו בכל אלה.` },
      { h: "ביקורת" },
      { level: "read", t: "חמש ערים הן מדגם קטן, וארבע מהן באותה מדינה. ייתכן שחלק מהמשותף הוא ישראלי ולא עירוני. חלק מהערכים הם הערכות, ושניים מחמשת הפערים המשותפים, אנרגיה ועומס חנקן, נשענים רק עליהן." },
      { h: "הסתירה" },
      { level: "guess", t: "שינוי אקלים ועומס חנקן נקבעים ברובם מחוץ לגבול העירוני, ולכן סביר שיופיעו בכל עיר. שוויון חברתי ואנרגיה לא מתיישבים עם ההסבר הזה באותה קלות. בדיקה: להשוות לעיר נוספת מחוץ לישראל ולהולנד." },
      { h: "המסקנה" },
      { mark: true, t: "המשותף מבוסס. ההסבר שלו עדיין השערה." },
      { h: "מה עוד לא ידוע" },
      { t: "איזה חלק מכל פער משותף נמצא בסמכות העירייה, ואיזה חלק בסמכות המדינה." },
    ],
    sources: ["app"],
    derivedFrom: "paper-budget",
    certainty: { label: "לא מוכרע", note: "העובדה שהפערים משותפים עולה מהנתונים. הסיבה לכך לא נבדקה." },
  },
  {
    id: "paper-income",
    type: "paper",
    title: "האם עיר עם הכנסה גבוהה קרובה יותר לדונט?",
    lead: "שאלת המחקר: האם ממד ההכנסה מנבא את המרחק הכולל.",
    blocks: [
      { h: "למה זה חשוב" },
      { t: "אם הכנסה מקרבת לדונט, צמיחה היא הדרך פנימה. אם לא, צריך מנוף אחר." },
      { h: "השיטה" },
      { level: "read", src: "app", t: "הושוו ממד ההכנסה והפער הכולל בחמש הערים." },
      { h: "הראיות" },
      { level: "read", src: "app", t: `תל אביב: הכנסה ${v("tel-aviv", "income")}, פער ${ta.gap}. באר שבע: הכנסה ${v("beer-sheva", "income")}, פער ${bs.gap}. אמסטרדם: הכנסה ${v("amsterdam", "income")}, פער ${ams.gap}.` },
      { h: "השוואה" },
      { level: "read", t: `שלוש הערים כמעט שוות בממד ההכנסה, והפערים הכוללים שלהן רחוקים זה מזה: בין תל אביב לאמסטרדם ${ta.gap - ams.gap} נקודות.` },
      { h: "ביקורת" },
      { level: "read", t: "חמש נקודות אינן מתאם. בערי ישראל ממד ההכנסה הוא שיעור המרוצים ממצבם הכלכלי, לא שכר, ובאמסטרדם הוא הערכה. לכן ההשוואה חלשה מכפי שהיא נראית." },
      { h: "המסקנה" },
      { mark: true, t: "בחמש הערים, הכנסה לא מנבאת קרבה לדונט." },
      { h: "מה עוד לא ידוע" },
      { t: "האם יש סף הכנסה שמעליו כל תוספת נקנית בחריגה אקולוגית. זו כבר שאלה של מסה." },
    ],
    sources: ["app"],
    derivedFrom: "story-five",
    certainty: { label: "לא מוכרע", note: "מדגם של חמש ערים, וערכים מנורמלים." },
  },
  {
    id: "essay-average",
    type: "essay",
    title: "מה הממוצע מסתיר",
    lead: "הנחת היסוד שמתערערת: שממוצע מתאר עיר.",
    blocks: [
      { h: "ההנחה" },
      { t: "כשמסכמים עיר במספר אחד, מניחים שהמספר מתאר את מי שגר בה." },
      { h: "הערעור" },
      { level: "read", src: "app", t: `ממוצע הרצפה החברתית של תל אביב הוא ${ta.r.socialScore}, הגבוה בין הערים הישראליות. ובאותה עיר דיור עומד על ${v("tel-aviv", "housing")}.` },
      { level: "fact", src: "cbs", t: `לפי הלמ"ס, ${raw("rent30", "tel-aviv")}% ממשקי הבית בתל אביב הוציאו ב-2022 על דיור 30% ויותר מההכנסה נטו. הממוצע הארצי: 34.6%.` },
      { level: "read", t: "ממוצע גבוה וחור עמוק חיים יחד בלי סתירה. הממוצע שייך לעיר. החור שייך לאנשים מסוימים בתוכה." },
      { h: "חיבור מתחום אחר" },
      { level: "read", t: "אדריכל לא מתכנן בניין לפי העומס הממוצע על הרצפה. הוא מתכנן לפי הנקודה החלשה, כי שם הבניין נשבר. הדונט מציע את אותו היגיון לעיר: לא ממוצע, אלא החור העמוק." },
      { h: "ההשערה" },
      { level: "guess", t: "עיר נשברת במקום החלש שלה ולא בממוצע שלה. בדיקה: לפרק ממד אחד לפי שכונות, ולראות אם החור מתרכז או מתפזר." },
      { mark: true, t: "הממוצע של העיר, החור של מישהו." },
      { h: "השאלה שנשארת" },
      { t: "אם נדע מי גר בתוך החור, האם עדיין נקרא לו פער, או שנקרא לו בשם?" },
    ],
    sources: ["app", "cbs"],
    derivedFrom: "paper-income",
  },
  {
    id: "essay-floor",
    type: "essay",
    title: "האם רצפה היא מספר?",
    lead: "הנחת היסוד שמתערערת: שיש סף אחד שמעליו צורך מולא.",
    blocks: [
      { h: "ההנחה" },
      { level: "read", src: "app", t: "באפליקציה צורך נחשב מולא מ-70 ומעלה, ולחץ נחשב בטוח עד 40. הספים האלה קובעים כל צבע על המסך." },
      { h: "הערעור" },
      { level: "read", t: "אף אחד לא מדד את 70. זו החלטה. אילו הרצפה הייתה 60, חלק מהאדום היה נעלם בלי שדבר בעיר השתנה." },
      { level: "fact", src: "oxfam", t: "גם הנייר המקורי של רוורת' מציג מסגרת מושגית, ולא ממצאים אמפיריים." },
      { h: "חיבור מתחום אחר" },
      { level: "read", t: "בתכנון עירוני, תקן הוא הסכמה שהתקבעה: רוחב מדרכה, שטח ירוק לנפש. מי שקובע את התקן קובע מה ייחשב חוסר. הרצפה של הדונט היא תקן כזה, רק שעוד לא התקיים עליו דיון." },
      { h: "ההשערה" },
      { level: "guess", t: "רצפה שנקבעת יחד עם התושבים תהיה גבוהה יותר בדיור ונמוכה יותר בממדים אחרים. בדיקה: לשאול תושבים בשתי שכונות מה נחשב אצלם מספיק." },
      { mark: true, t: "מי שקובע את הרצפה קובע מה אדום." },
      { h: "השאלה שנשארת" },
      { t: "למי בעיר יש זכות לקבוע מה זה מספיק?" },
    ],
    sources: ["app", "oxfam"],
    derivedFrom: "paper-shared",
  },
  {
    id: "essay-edge",
    type: "essay",
    title: "איפה נגמרת עיר?",
    lead: "הנחת היסוד שמתערערת: שהחריגה של עיר שייכת לה.",
    blocks: [
      { h: "ההנחה" },
      { level: "read", src: "app", t: `הדונט של אשדוד מראה ${ash.r.overshoots.length} לחצים מעל התקרה, והאפליקציה רושמת את כולם על שמה.` },
      { h: "הערעור" },
      { level: "guess", t: "עיר שמשרתת אזור רחב ממנה נושאת לחץ שנוצר עבור אחרים. אם כך, חלק מהאדום בטבעת החיצונית של אשדוד שייך למי שנהנה מהשירות ולא גר בה. בדיקה: לפרק לחץ אחד, למשל זיהום אוויר, לפי מקור הפעילות." },
      { level: "fact", src: "amsterdam", t: "הדיוקן של אמסטרדם מבחין בדיוק בזה: הוא בוחן את העיר בעדשה מקומית ובעדשה עולמית בנפרד." },
      { h: "חיבור מתחום אחר" },
      { level: "read", t: "באקולוגיה של נחל, השפך משלם על מה שקרה במעלה האגן. אי אפשר לשקם שפך בלי להסתכל על האגן כולו. עיר היא שפך של הרבה אגנים: סחורות, אנרגיה, עובדים." },
      { mark: true, t: "עיר היא שפך של אגנים רבים." },
      { h: "השאלה שנשארת" },
      { t: "אם הגבול האקולוגי של עיר אינו הגבול המוניציפלי שלה, על איזו מפה מציירים את הדונט?" },
    ],
    sources: ["app", "amsterdam"],
    derivedFrom: "story-amsterdam",
  },
  {
    id: "art-haiku",
    type: "art",
    title: "שלושה הייקו לשלוש ערים",
    lead: "כל שיר נשען על מספר אחד מהלוח.",
    blocks: [
      { level: "dream", verse: ["תל אביב", "אור בכל חלון", "ואין חלון אחד פנוי", "ארבעים ותשע"] },
      { level: "read", src: "app", t: `המספר: דיור בתל אביב, ${v("tel-aviv", "housing")}.` },
      { level: "dream", verse: ["באר שבע", "הבית כמעט בהישג יד", "הדרך אל הקול ארוכה", "רוח במדבר"] },
      { level: "read", src: "app", t: `המספרים: דיור ${v("beer-sheva", "housing")}, קול פוליטי ${v("beer-sheva", "political_voice")}.` },
      { level: "dream", verse: ["אשדוד", "הים נותן הכול", "ולוקח קצת מהאוויר", "שתי טבעות, עיר אחת"] },
      { level: "read", src: "app", t: `המספרים: מים ${v("ashdod", "water")}, זיהום אוויר ${v("ashdod", "air")}.` },
    ],
    sources: ["app"],
    derivedFrom: "essay-average",
  },
  {
    id: "art-vote",
    type: "art",
    title: "ישיבת תקציב שבה הדונט מצביע",
    lead: "ניסוי מחשבתי: מה אם לטבעת היה קול.",
    blocks: [
      { level: "dream", t: "בישיבה יש כיסא ריק, ועליו מונח עיגול. כשמגיעים לסעיף, היושבת בראש שואלת: מה אומר הדונט?" },
      { level: "dream", t: "מישהו מזיז את התחבורה מ-20 ל-35. העיגול מתכווץ מעט בצד אחד ומתנפח בצד אחר. אף אחד לא מדבר. כולם רואים על מה ויתרו." },
      { level: "dream", t: "לדונט אין זכות וטו. יש לו זכות אחת: שכל הצבעה תתקיים מולו, ושהמספר שבמרכזו ייקרא בקול לפני שמרימים יד." },
      { level: "read", src: "app", t: `הבסיס: באשדוד המספר במרכז הוא ${ash.gap}. החלוקה הטובה ביותר מורידה אותו ב-${ash.saved} בלבד.` },
      { mark: true, t: "לא להחליט בשביל העיר. להחליט מולה." },
    ],
    sources: ["app"],
    derivedFrom: "paper-budget",
  },
  {
    id: "art-letter",
    type: "art",
    title: "מכתב מעיר שנכנסה לדונט",
    lead: "עולם אפשרי: תושבת כותבת מהיום שבו המספר במרכז הגיע לאפס.",
    blocks: [
      { level: "dream", t: "שלום לך, מי שקוראת את זה כשהמספר עדיין גדול." },
      { level: "dream", t: "לא הרגשנו את היום שבו זה קרה. לא היה טקס. פשוט בוקר אחד מישהי בעירייה פתחה את הלוח, ובמרכז היה כתוב אפס, והיא חשבה שזו תקלה." },
      { level: "dream", t: "מה שהשתנה קודם לא היה המספר. היו אלה השאלות. הפסקנו לשאול כמה גדלנו השנה, והתחלנו לשאול מי עדיין בחוץ. את השאלה השנייה אי אפשר לשאול בלי לדעת שמות." },
      { level: "dream", t: "האדום האחרון שנסגר היה זה שכולם חשבו שאינו שלנו. הוא נסגר כשהפסקנו להתווכח של מי הוא." },
      { level: "read", src: "app", t: `הבסיס: ${sharedSocial.length + sharedEco.length} פערים משותפים לכל חמש הערים, ובהם ${names(sharedSocial)}.` },
      { mark: true, t: "קודם משתנה השאלה, אחר כך המספר." },
    ],
    sources: ["app"],
    derivedFrom: "essay-edge",
  },
];

export const workById = (id: string | null | undefined) => works.find((w) => w.id === id);
