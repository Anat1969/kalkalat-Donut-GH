/**
 * מדידות לערים בישראל, ממד אחר ממד.
 * רמת ידע: המספר שנמדד הוא עובדה. ההמרה לסולם 0 עד 100 של הדונט היא פרשנות, והכלל כתוב ליד כל ממד.
 * ממד שאין לו מדידה ברמת עיר נשאר הערכה, ולא מופיע כאן.
 */
export interface DataSource {
  id: string;
  title: string;
  detail: string;
  url: string;
}

export const CBS: DataSource = {
  id: "cbs",
  title: 'הלמ"ס, מדדי איכות חיים, קיימות וחוסן לאומי 2024 (פרסום 1976)',
  detail: 'קובץ הנתונים לעיבוד, גיליון "מדדים בערים הגדולות", מעודכן ל-25.12.2025',
  url: "https://www.cbs.gov.il/he/publications/Pages/2025/indicators24.aspx",
};

const LA_URL = "https://www.cbs.gov.il/he/publications/Pages/2019/הרשויות-המקומיות-בישראל-קובצי-נתונים-לעיבוד-1999-2017.aspx";

export const dataSources: DataSource[] = [
  CBS,
  { id: "la24", title: 'הלמ"ס, הרשויות המקומיות בישראל, קובץ נתונים לעיבוד 2024', detail: 'גיליון "נתונים פיזיים ונתוני אוכלוסייה"', url: LA_URL },
  { id: "la21", title: 'הלמ"ס, הרשויות המקומיות בישראל, קובץ נתונים לעיבוד 2021', detail: "השנה האחרונה שבה מתפרסם מדד ג'יני לרשות. נתוני 2019", url: LA_URL },
  {
    id: "ashdod-climate",
    title: "עיריית אשדוד, המאיץ להיערכות לשינויי האקלים ואנרגיה מקיימת: מסמך הערכת המצב (דצמבר 2021)",
    detail: 'סעיף 1.3, "חישובי פליטות גזי חממה כולל מפעלי תעשייה", עמ\' 24. נתוני 2019',
    url: "https://www.gov.il/files/Sviva/authorities/ashdod.pdf",
  },
  {
    id: "mevaker",
    title: "מבקר המדינה, פעולות ממשלת ישראל והיערכותה למשבר האקלים, תקציר (2021)",
    detail: "היעד הלאומי: 7.7 טון שווה ערך פחמן דו-חמצני לנפש",
    url: "https://library.mevaker.gov.il/sites/DigitalLibrary/Documents/2021/Climate/2021-Climate-101-Taktzir.docx",
  },
];

export const sourceById = (id: string) => dataSources.find((s) => s.id === id)!;

export interface Indicator {
  id: string;
  name: string;
  year: string;
  unit: string;
  /** מזהה המקור ב-dataSources */
  source: string;
  /** ערך לפי עיר. null: הלמ"ס לא מפרסמת ערך לעיר הזו */
  by: Record<string, number | null>;
}

const ind = (id: string, name: string, year: string, unit: string, ashdod: number | null, telAviv: number | null, haifa: number | null, beerSheva: number | null): Indicator => ({
  id,
  name,
  year,
  unit,
  source: "cbs",
  by: { ashdod, "tel-aviv": telAviv, haifa, "beer-sheva": beerSheva },
});
const from = (source: string, i: Indicator): Indicator => ({ ...i, source });

export const indicators: Indicator[] = [
  ind("health", "מעריכים את בריאותם כטובה או טובה מאוד, בני 20 ומעלה", "2024", "%", 72.0, 90.2, 80.4, 78.0),
  ind("bagrut", "זכאים לבגרות בקרב בני 26", "2024", "%", 53.5, 74.6, 62.2, 68.1),
  ind("econ", "מרוצים ממצבם הכלכלי, בני 20 ומעלה", "2024", "%", 59.3, 68.5, 63.5, 67.1),
  ind("safe", "מרגישים בטוחים ללכת לבד בחשכה באזור המגורים, בני 20 ומעלה", "2024", "%", 69.8, 70.5, 64.4, 64.5),
  ind("justice", "נותנים אמון במערכת המשפט, בני 20 ומעלה", "2024", "%", 35.5, 59.2, 51.7, 38.2),
  ind("turnout", "שיעור ההצבעה בבחירות לכנסת ה-25", "2022", "%", 64.4, 59.6, 55.5, 61.3),
  ind("managers", "יחס נשים לגברים בתפקידי ניהול במגזר הציבורי", "2024", "יחס", 0.76, 1.12, null, 0.46),
  ind("rent30", "משקי בית שמוציאים על דיור 30% ויותר מההכנסה נטו", "2022", "%", 28.1, 50.8, 36.9, 32.1),
  ind("lonely", "חשים בדידות, בני 20 ומעלה", "2023 עד 2024", "%", 20.4, 19.6, 22.5, 22.9),
  ind("internet", "משתמשים באינטרנט, בני 20 ומעלה", "2024", "%", 90.0, 96.5, 92.7, 87.4),
  ind("coliform", "דגימות מי שתייה עם חריגה בקוליפורמים", "2024", "%", 0.15, 0.99, 0.34, 0.23),
  ind("pm25", "חשיפה לחלקיקים PM2.5 ביחס לערך היעד (100 = ביעד)", "2024", "", 322.1, 338.0, 284.6, 312.8),
  ind("no2", "חשיפה לחנקן דו-חמצני NO2 ביחס לערך היעד (100 = ביעד)", "2024", "", 144.1, 175.2, 111.2, 103.2),
  ind("o3", "חשיפה לאוזון O3 בעונת השיא ביחס לערך היעד (100 = ביעד)", "2024", "", 169.0, 177.6, 169.1, 177.1),
  from("la21", ind("gini", "מדד ג'יני לאי-שוויון בשכר השכירים (0 = שוויון מלא)", "2019", "", 0.414, 0.471, 0.474, 0.421)),
  from("la24", ind("water", 'צריכת מים ביתית, מ"ק לנפש בשנה (הממוצע הארצי: 79.9)', "2024", "", 94.0, 98.4, 80.5, 96.4)),
  from("la24", ind("built", "שטח בנוי מתוך שטח השיפוט", "קובץ 2024", "%", 43.3, 75.7, 59.6, 26.1)),
  from("ashdod-climate", ind("ghg", "פליטות גזי חממה כולל מפעלי תעשייה, טון שווה ערך פחמן דו-חמצני לנפש (3,452,718 טון ל-225,939 תושבים)", "2019", "", 15.3, null, null, null)),
];

/** הממוצע הארצי של צריכת מים ביתית לנפש, מאותו קובץ */
const WATER_NATIONAL = 79.9;
/** היעד הלאומי לפליטות גזי חממה לנפש */
const GHG_TARGET = 7.7;

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x)));

/**
 * סולם החריגה מיעד, לזיהום אוויר, לאקלים ולמים. times: פי כמה מערך היעד.
 * עד היעד הסולם יחסי, והיעד עצמו הוא התקרה (40). מעל היעד כל כפולה מוסיפה 20, כך שהסולם מתמלא בפי 4 מהיעד.
 * למה לא יחסי עד הסוף: כלל יחסי ממלא את הסולם כבר בפי 2.5, ואז מדידה אחת מאפילה על ממדים שכנים שהם הערכות בסולם מתון יותר.
 */
export const overScale = (times: number) => (times <= 1 ? 40 * times : 40 + 20 * (times - 1));

export interface Rule {
  dim: string;
  uses: string[];
  /** כלל ההמרה לסולם הדונט, במילים */
  text: string;
  calc: (xs: number[]) => number;
}

export const rules: Rule[] = [
  { dim: "health", uses: ["health"], text: "האחוז עצמו", calc: ([a]) => a },
  { dim: "education", uses: ["bagrut"], text: "האחוז עצמו", calc: ([a]) => a },
  { dim: "income", uses: ["econ"], text: "האחוז עצמו", calc: ([a]) => a },
  { dim: "peace", uses: ["safe", "justice"], text: "ממוצע שני האחוזים: ביטחון וצדק", calc: mean },
  { dim: "political_voice", uses: ["turnout"], text: "האחוז עצמו", calc: ([a]) => a },
  { dim: "gender_equality", uses: ["managers"], text: "היחס כפול 100, עד 100", calc: ([a]) => a * 100 },
  { dim: "housing", uses: ["rent30"], text: "100 פחות האחוז", calc: ([a]) => 100 - a },
  { dim: "networks", uses: ["lonely", "internet"], text: "ממוצע של מי שאינם בודדים ושל משתמשי האינטרנט", calc: ([lonely, net]) => (100 - lonely + net) / 2 },
  { dim: "water", uses: ["coliform"], text: "100 פחות האחוז", calc: ([a]) => 100 - a },
  {
    dim: "air",
    uses: ["pm25", "no2", "o3"],
    text: "ממוצע שלושת המזהמים. עמידה ביעד היא התקרה (40), וכל כפולה נוספת של היעד מוסיפה 20 נקודות",
    calc: (xs) => overScale(mean(xs) / 100),
  },
  { dim: "social_equity", uses: ["gini"], text: "100 פחות הג'יני באחוזים. נמדד בשכר השכירים בלבד, לא בכלל ההכנסות", calc: ([g]) => 100 - g * 100 },
  {
    dim: "freshwater",
    uses: ["water"],
    text: "אין ערך יעד רשמי, ולכן הממוצע הארצי הוא התקרה (40). כל כפולה נוספת מוסיפה 20. זו בחירה מקלה",
    calc: ([w]) => overScale(w / WATER_NATIONAL),
  },
  { dim: "land", uses: ["built"], text: "האחוז עצמו", calc: ([a]) => a },
  {
    dim: "climate",
    uses: ["ghg"],
    text: "היעד הלאומי, 7.7 טון לנפש, הוא התקרה (40). כל כפולה נוספת של היעד מוסיפה 20 נקודות",
    calc: ([t]) => overScale(t / GHG_TARGET),
  },
];

export interface Measured {
  dim: string;
  value: number;
  rule: string;
  parts: { indicator: Indicator; raw: number }[];
}

const indicatorById = (id: string) => indicators.find((i) => i.id === id)!;

/** הממדים המדודים של עיר. עיר בלי מדידות מחזירה רשימה ריקה. */
export const measuredFor = (cityId: string): Measured[] =>
  rules.flatMap((r) => {
    const parts = r.uses.map((u) => ({ indicator: indicatorById(u), raw: indicatorById(u).by[cityId] }));
    if (parts.some((p) => p.raw === null || p.raw === undefined)) return [];
    const full = parts as { indicator: Indicator; raw: number }[];
    return [{ dim: r.dim, value: clamp(r.calc(full.map((p) => p.raw))), rule: r.text, parts: full }];
  });

/** ממדים שחיפשתי להם מדידה ברמת עיר ולא מצאתי, והסיבה */
export const notFound: Record<string, string> = {
  food: "סקר הביטחון התזונתי של הביטוח הלאומי מתפרסם לפי מחוז, לא לפי עיר.",
  energy: "לא מצאתי נתון עירוני על חלקה של אנרגיה נקייה. במסמך האקלים של עיריית אשדוד יש נתון על מבני העירייה בלבד.",
  ocean: "חמצון אוקיינוסים נמדד בים, לא ברמת עיר.",
  chemical: 'מרשם הפליטות (מפל"ס) מדווח לפי מפעל, ולא מצאתי סיכום עירוני עם ערך יעד.',
  nitrogen: "לא מצאתי מדידה של עומס חנקן ברמת עיר.",
  biodiversity: 'מדד המגוון הביולוגי של הלמ"ס הוא ארצי בלבד.',
  ozone: "שכבת האוזון נמדדת ברמה עולמית, לא ברמת עיר.",
  climate: "לא מצאתי מצאי פליטות עירוני שאפשר להשוות.",
  social_equity: "לא מצאתי מדד אי-שוויון ברמת עיר.",
  freshwater: "לא מצאתי נתון על צריכת מים ברמת עיר.",
  land: "לא מצאתי נתון על שימושי קרקע ברמת עיר.",
  gender_equality: 'הלמ"ס לא מפרסמת את המדד לעיר הזו.',
};

export const formatRaw = (p: { indicator: Indicator; raw: number }) => `${p.raw}${p.indicator.unit === "%" ? "%" : ""}`;

/**
 * פליטות גזי חממה באשדוד, 2019, טון שווה ערך פחמן דו-חמצני לפי מגזר.
 * מקור: מסמך הערכת המצב של העירייה, סעיף 1.3, עמוד 24. המספרים הם עובדה, והאחוזים מחושבים מהם.
 */
export const ashdodGhg: { name: string; tons: number }[] = [
  { name: "חשמל ואנרגיה", tons: 2096104 },
  { name: "מפעלי תעשייה", tons: 809313 },
  { name: "פסולת", tons: 302565 },
  { name: "תחבורה", tons: 225989 },
  { name: "מים", tons: 18747 },
];
