import { cityById } from "@/data/cities";
import { allDimensions } from "@/data/dimensions";
import { analyze } from "@/lib/insight";
import { bestAllocation } from "@/lib/scenario";

/** הגדרות הסרטון. קול: Gemini TTS, דוברת Aoede. מהירות 1.2 נשרפת בקובץ */
export const filmSettings = {
  voice: "Aoede",
  tempo: 1.2,
  tone: "נשי, טבעי, בטוח ותקיף. ענייני, בלי פאתוס",
  length: "כדקה, שמונה סצנות",
};

export interface Scene {
  insight: string;
  say: string;
}

/** התסריט. המספרים מחושבים מהנתונים של אשדוד */
export function filmScript(): Scene[] {
  const a = cityById("ashdod")!;
  const r = analyze(a.values, a.nameHe, a.measured.map((m) => m.dim));
  const saved = r.totalGap - bestAllocation(a.values).gap;
  const estimates = allDimensions.length - a.measured.length;
  return [
    { insight: "עיר נמדדת בשני גבולות", say: "עיר טובה לא נמדדת בצמיחה. היא נמדדת במרחק שלה מרצפה חברתית, ומתקרה אקולוגית." },
    { insight: "התאוריה: כלכלת הדונט", say: "קייט רוורת' ציירה את הכלכלה כדונט. בפנים, רצפה של שנים עשר צרכים. בחוץ, תקרה של תשעה גבולות של כדור הארץ. ובין השתיים, המרחב הבטוח והצודק." },
    { insight: "המטרה: מבט אחד", say: "המטרה שלנו פשוטה. לראות במבט אחד איפה העיר חסרה, איפה היא חורגת, ומה שקל תקציב משנה." },
    { insight: "הכלי: 21 ממדים, 5 ערים", say: "הלוח מציג עשרים ואחד ממדים, באותו קנה מידה לכל עיר. אדום הוא פער. ירוק הוא מרחב בטוח." },
    { insight: `אשדוד: ${r.totalGap} נקודות מחוץ לדונט`, say: `באשדוד, ${a.measured.length} ממדים נמדדים. ${r.totalGap} נקודות מחוץ לדונט. הפער הגדול שנמדד: ${r.headline.split(": ")[1] ?? r.headline}.` },
    { insight: "יתרונות וחסרונות", say: `היתרון: השוואה בקנה מידה אחד. החיסרון: הסולם הוא פרשנות, ו${estimates} ממדים באשדוד עדיין הערכה.` },
    { insight: "התייעלות ופעולה", say: `תקציב ממונף סוגר ${saved} נקודות. מתחילים בפער המדוד הגדול, משלימים מדידות, ובודקים שוב בעוד שנה.` },
    { insight: "מספיק לכל אחד, בלי לשבור את השמיים", say: "מספיק לכל אחד. בלי לשבור את השמיים." },
  ];
}
