import { CEIL, FLOOR, ecologicalDimensions, socialDimensions } from "@/data/dimensions";
import type { Values } from "@/data/cities";

export interface GapItem {
  id: string;
  nameHe: string;
  value: number;
  /** מרחק בנקודות מהרצפה או מהתקרה */
  gap: number;
}

export interface Insight {
  socialScore: number;
  ecoScore: number;
  shortfalls: GapItem[];
  overshoots: GapItem[];
  /** סך כל הנקודות מחוץ לדונט: חוסר מתחת לרצפה ועוד חריגה מעל התקרה */
  totalGap: number;
  headline: string;
  explain: string;
}

const mean = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / (xs.length || 1));

/** חוסר של צורך חברתי: כמה נקודות מתחת לרצפה */
export const shortfallOf = (v: number) => Math.max(0, FLOOR - v);
/** חריגה של לחץ אקולוגי: כמה נקודות מעל התקרה */
export const overshootOf = (v: number) => Math.max(0, v - CEIL);

export function totalGap(values: Values): number {
  const s = socialDimensions.reduce((acc, d) => acc + shortfallOf(values[d.id] ?? 0), 0);
  const e = ecologicalDimensions.reduce((acc, d) => acc + overshootOf(values[d.id] ?? 0), 0);
  return Math.round(s + e);
}

/**
 * headlineFrom: מזהי הממדים המדודים. כשיש כאלה, הכותרת נבחרת רק מתוכם,
 * כדי שהמשפט הראשי של העיר לא יישען על הערכה בלי מקור. הספירות והמספר במרכז כוללים את כל הממדים.
 */
export function analyze(values: Values, cityName: string, headlineFrom: string[] = []): Insight {
  const socialScore = mean(socialDimensions.map((d) => values[d.id] ?? 0));
  const ecoScore = mean(ecologicalDimensions.map((d) => values[d.id] ?? 0));

  const shortfalls = socialDimensions
    .map((d) => ({ id: d.id, nameHe: d.nameHe, value: values[d.id] ?? 0, gap: shortfallOf(values[d.id] ?? 0) }))
    .filter((x) => x.gap > 0)
    .sort((a, b) => b.gap - a.gap);
  const overshoots = ecologicalDimensions
    .map((d) => ({ id: d.id, nameHe: d.nameHe, value: values[d.id] ?? 0, gap: overshootOf(values[d.id] ?? 0) }))
    .filter((x) => x.gap > 0)
    .sort((a, b) => b.gap - a.gap);

  const sourced = (x: { id: string }) => headlineFrom.length === 0 || headlineFrom.includes(x.id);
  const anySourced = [...shortfalls, ...overshoots].some(sourced);
  const pick = (xs: typeof shortfalls) => (anySourced ? xs.filter(sourced)[0] : xs[0]);
  const deepest = pick(shortfalls);
  const highest = pick(overshoots);
  let headline: string;
  if (!deepest && !highest) headline = `${cityName} בתוך הדונט: מספיק, בלי חריגה`;
  else if (deepest && (!highest || deepest.gap >= highest.gap)) headline = `${cityName}: ${deepest.nameHe}, החור העמוק בדונט`;
  else headline = `${cityName}: ${highest.nameHe} פורץ את התקרה`;

  const explain = `${shortfalls.length} מתוך ${socialDimensions.length} צרכים מתחת לרצפה, ו-${overshoots.length} מתוך ${ecologicalDimensions.length} לחצים מעל התקרה.`;

  return { socialScore, ecoScore, shortfalls, overshoots, totalGap: totalGap(values), headline, explain };
}

export const CAVEAT = 'בערים בישראל רוב הממדים מדודים והשאר הערכות, ובאמסטרדם הכול הערכה. הסולם 0 עד 100 הוא פרשנות.';

/** הערת הנתונים של עיר אחת: כמה מדוד וכמה הערכה */
export const caveatFor = (measuredCount: number, total: number): string =>
  measuredCount > 0 ? `${measuredCount} מתוך ${total} ממדים מדודים, השאר הערכות.` : "כל הממדים בעיר הזו הם הערכות, לא מדידה.";
