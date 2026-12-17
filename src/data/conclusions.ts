import { budgetCategories } from "@/data/budget";
import { cities, cityById } from "@/data/cities";
import { allDimensions, dimensionById } from "@/data/dimensions";
import { ashdodGhg, measuredFor } from "@/data/measured";
import { analyze } from "@/lib/insight";
import { bestAllocation, encodeAlloc } from "@/lib/scenario";
import type { Level } from "@/data/works";

export interface Item {
  t: string;
  level: Level;
  src?: string;
}

export interface Section {
  id: "pros" | "cons" | "efficiency" | "actions";
  title: string;
  /** מה הסעיף עונה */
  ask: string;
  concept: Item[];
  city: Item[];
}

export const theory: Item[] = [
  { t: "הכלכלה נמדדת בשגשוג בתוך הדונט, ולא בצמיחה. המטרה היא מספיק לכל אחד, בלי לחרוג מגבולות הכוכב.", level: "fact", src: "book" },
  { t: "הטבעת הפנימית היא רצפה חברתית של 12 צרכים: מזון, מים, בריאות, חינוך, הכנסה, שלום, קול, שוויון, דיור, רשתות, אנרגיה.", level: "fact", src: "oxfam" },
  { t: "הטבעת החיצונית היא תקרה אקולוגית של תשעה גבולות כוכב: אקלים, אוקיינוס, כימיקלים, חנקן, מים מתוקים, קרקע, מגוון ביולוגי, אוויר ואוזון.", level: "fact", src: "rockstrom" },
  { t: "ברמת העיר, אמסטרדם תרגמה את הדונט לכלי פעולה ב-2020. האפליקציה הולכת בדרך הזו בקנה מידה אחד לכל העיר.", level: "fact", src: "amsterdam" },
];

const names = (ids: string[]) => ids.map((id) => dimensionById[id].nameHe).join(", ");
const pct = (n: number, total: number) => `${((n / total) * 100).toFixed(1)}%`;

/** כל הטקסטים של המסקנות. המספרים מחושבים מנתוני העיר, ולא נכתבים ביד */
export function conclusionsFor(cityId = "ashdod"): Section[] {
  const city = cityById(cityId) ?? cities[0];
  const measuredIds = city.measured.map((m) => m.dim);
  const r = analyze(city.values, city.nameHe, measuredIds);
  const estimateIds = allDimensions.map((d) => d.id).filter((id) => !measuredIds.includes(id));
  const ranks = [...cities].sort((a, b) => b.measured.length - a.measured.length);
  const best = bestAllocation(city.values);
  const saved = r.totalGap - best.gap;
  const bestNames = budgetCategories
    .filter((c) => (best.alloc[c.id] ?? 0) > 20)
    .sort((a, b) => (best.alloc[b.id] ?? 0) - (best.alloc[a.id] ?? 0))
    .map((c) => `${c.nameHe} ${Math.round(best.alloc[c.id])}`);
  const measuredShort = r.shortfalls.filter((x) => measuredIds.includes(x.id));
  const measuredOver = r.overshoots.filter((x) => measuredIds.includes(x.id));
  const metFloor = city.measured.filter((m) => dimensionById[m.dim].ring === "social" && m.value >= 70).map((m) => m.dim);
  const ghgTotal = ashdodGhg.reduce((a, g) => a + g.tons, 0);
  const energy = ashdodGhg[0];
  const plants = ashdodGhg[1];
  const first = measuredOver[0] ?? measuredShort[0];
  const isAshdod = city.id === "ashdod";

  const cityGhg: Item[] = isAshdod
    ? [
        {
          t: `ב-2019 נפלטו באשדוד ${ghgTotal.toLocaleString("he-IL")} טון שווה ערך פחמן דו-חמצני. ${energy.name}: ${pct(energy.tons, ghgTotal)}, ${plants.name}: ${pct(plants.tons, ghgTotal)}, ${ashdodGhg[2].name}: ${pct(ashdodGhg[2].tons, ghgTotal)}, ${ashdodGhg[3].name}: ${pct(ashdodGhg[3].tons, ghgTotal)}.`,
          level: "fact",
          src: "ashdod-climate",
        },
        {
          t: `חישוב, לא תחזית: קיצוץ של עשרה אחוזים בפליטות החשמל והאנרגיה מוריד ${((energy.tons * 0.1 * 100) / ghgTotal).toFixed(1)}% מכלל הפליטות של העיר.`,
          level: "read",
          src: "ashdod-climate",
        },
      ]
    : [];

  return [
    {
      id: "pros",
      title: "יתרונות",
      ask: "מה הכלי נותן",
      concept: [
        { t: "מודל אחד מחבר רצפה חברתית ותקרה אקולוגית, במקום מדד אחד של צמיחה.", level: "fact", src: "book" },
        { t: "אותו קנה מידה בכל הדונטים: נקודה אחת שווה אותו אורך, ולכן אפשר להשוות עיר לעיר.", level: "fact", src: "app" },
        { t: "תרחיש התקציב הופך פער לשאלה על ויתור: כל שקל שזז הוא גם ויתור.", level: "read" },
      ],
      city: [
        { t: `${city.measured.length} מתוך ${allDimensions.length} ממדים של ${city.nameHe} מדודים${ranks[0].id === city.id ? ", הכי הרבה מבין חמש הערים" : ""}.`, level: "fact", src: "cbs" },
        { t: metFloor.length ? `${metFloor.length} צרכים מדודים מעל הרצפה: ${names(metFloor)}.` : "אין צורך מדוד מעל הרצפה.", level: "fact", src: "cbs" },
        { t: `תקציב ממונף, לפי המקדמים של האפליקציה, סוגר ${saved} נקודות מתוך ${r.totalGap}.`, level: "guess" },
      ],
    },
    {
      id: "cons",
      title: "חסרונות",
      ask: "מה הכלי לא יודע",
      concept: [
        { t: "הסולם 0 עד 100 הוא פרשנות. כלל ההמרה כתוב ליד כל ממד, ואפשר לחלוק עליו.", level: "read" },
        { t: "תקרות הכוכב נקבעו לעולם כולו. העברתן לעיר היא קירוב.", level: "read", src: "rockstrom" },
        { t: "מקדמי התקציב הם השערה, לא אומדן אמפירי.", level: "guess" },
        { t: "ממד בלי מדידה ברמת עיר נשאר הערכה, ומסומן כך.", level: "fact", src: "app" },
      ],
      city: [
        { t: `${estimateIds.length} ממדים עדיין הערכה, ולא מצאתי להם מדידה עירונית: ${names(estimateIds)}.`, level: "fact", src: "app" },
        { t: measuredOver.length ? `חריגה מעל התקרה בממדים מדודים: ${measuredOver.map((x) => `${x.nameHe} (+${x.gap})`).join(", ")}.` : "אין חריגה מעל התקרה בממדים מדודים.", level: "read", src: "cbs" },
        { t: measuredShort.length ? `חוסר מתחת לרצפה בממדים מדודים: ${measuredShort.map((x) => `${x.nameHe} (−${x.gap})`).join(", ")}.` : "אין חוסר מתחת לרצפה בממדים מדודים.", level: "read", src: "cbs" },
        { t: "מים מתוקים נמדד מול ממוצע ארצי ולא מול יעד רשמי, ולכן הסולם בו מקל.", level: "read", src: "app" },
      ],
    },
    {
      id: "efficiency",
      title: "התייעלות",
      ask: "איפה חוסכים מאמץ וכסף",
      concept: [
        { t: "דונט אחד מחליף עשרות מדדים: 21 ממדים במבט אחד, והכותרת מחושבת מהנתונים.", level: "fact", src: "app" },
        { t: "מתחילים מהפער המדוד הגדול ביותר, ולא מכל הממדים בבת אחת.", level: "read" },
        { t: "עדכון מדידה אחת מעדכן את הלוח, את הכותרת ואת היצירות.", level: "fact", src: "app" },
      ],
      city: [
        ...cityGhg,
        { t: `החלוקה הממונפת של התקציב (מתוך 100): ${bestNames.join(", ")}.`, level: "guess" },
      ],
    },
    {
      id: "actions",
      title: "דרכי פעולה",
      ask: "מה עושים מחר בבוקר",
      concept: [
        { t: "למדוד: ממד אחר ממד, עם מקור, שנה וכלל המרה כתוב.", level: "read" },
        { t: "לאתר את הפער: חוסר מתחת לרצפה וחריגה מעל התקרה, באותו קנה מידה.", level: "read" },
        { t: "לבחון תרחיש: להזיז תקציב ולראות מה נסגר ומה נפתח.", level: "read" },
        { t: "להחליט, ולמדוד שוב בשנה הבאה.", level: "read" },
      ],
      city: [
        { t: first ? `להתחיל ב${first.nameHe}: ${r.headline.split(": ")[1] ?? r.headline}. הפער ${first.gap} נקודות, והוא מדוד.` : "אין פער מדוד. להתחיל בהשלמת מדידות.", level: "read", src: "cbs" },
        { t: `להשלים מדידה ל${estimateIds.length} הממדים שנשארו הערכה, דרך הגופים שמחזיקים את הנתונים: ביטוח לאומי, המשרד להגנת הסביבה, מרשם הפליטות.`, level: "guess" },
        { t: `לבחון את התקציב הממונף בלוח: ${bestNames.join(", ")}. זו שאלה, ולא החלטה.`, level: "guess" },
        { t: "למדוד שוב אחרי שנה, ולהשוות לחיפה, תל אביב ובאר שבע באותו קנה מידה.", level: "read" },
      ],
    },
  ];
}

export const bestLink = (cityId: string) => {
  const city = cityById(cityId) ?? cities[0];
  return `/tool?city=${city.id}&b=${encodeAlloc(bestAllocation(city.values).alloc)}`;
};

export const measuredCount = (cityId: string) => measuredFor(cityId).length;
