/**
 * מדידות לערים בישראל, ממד אחר ממד.
 * רמת ידע: המספר שנמדד הוא עובדה. ההמרה לסולם 0 עד 100 של הדונט היא פרשנות, והכלל כתוב ליד כל ממד.
 * ממד שאין לו מדידה ברמת עיר נשאר הערכה, ולא מופיע כאן.
 */
export const CBS = {
  title: 'הלמ"ס, מדדי איכות חיים, קיימות וחוסן לאומי 2024 (פרסום 1976)',
  detail: 'קובץ הנתונים לעיבוד, גיליון "מדדים בערים הגדולות", מעודכן ל-25.12.2025',
  url: "https://www.cbs.gov.il/he/publications/Pages/2025/indicators24.aspx",
};

export interface Indicator {
  id: string;
  name: string;
  year: string;
  unit: string;
  /** ערך לפי עיר. null: הלמ"ס לא מפרסמת ערך לעיר הזו */
  by: Record<string, number | null>;
}

const ind = (id: string, name: string, year: string, unit: string, ashdod: number | null, telAviv: number | null, haifa: number | null, beerSheva: number | null): Indicator => ({
  id,
  name,
  year,
  unit,
  by: { ashdod, "tel-aviv": telAviv, haifa, "beer-sheva": beerSheva },
});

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
];

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x)));

/**
 * סולם זיהום האוויר. times: פי כמה מערך היעד.
 * עד היעד הסולם יחסי, והיעד עצמו הוא התקרה (40). מעל היעד כל כפולה מוסיפה 20, כך שהסולם מתמלא בפי 4 מהיעד.
 * למה לא יחסי עד הסוף: כלל יחסי ממלא את הסולם כבר בפי 2.5, ואז מדידה אחת מאפילה על ממדים שכנים שהם הערכות בסולם מתון יותר.
 */
export const airScale = (times: number) => (times <= 1 ? 40 * times : 40 + 20 * (times - 1));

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
    calc: (xs) => airScale(mean(xs) / 100),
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

export const formatRaw = (p: { indicator: Indicator; raw: number }) => `${p.raw}${p.indicator.unit === "%" ? "%" : ""}`;
