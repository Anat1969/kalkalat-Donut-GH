export type Ring = "social" | "ecological";

export interface Dimension {
  id: string;
  nameHe: string;
  ring: Ring;
  /** מה הממד מודד, במשפט אחד */
  about: string;
  sdg?: string;
}

/** רצפה חברתית: צורך נחשב "מולא" מ-70 ומעלה */
export const FLOOR = 70;
/** תקרה אקולוגית: לחץ נחשב "בטוח" עד 40 */
export const CEIL = 40;

export const socialDimensions: Dimension[] = [
  { id: "food", nameHe: "מזון", ring: "social", about: "גישה לתזונה מספקת", sdg: "SDG 2" },
  { id: "water", nameHe: "מים", ring: "social", about: "גישה למים נקיים", sdg: "SDG 6" },
  { id: "health", nameHe: "בריאות", ring: "social", about: "נגישות ואיכות של שירותי בריאות", sdg: "SDG 3" },
  { id: "education", nameHe: "חינוך", ring: "social", about: "נגישות ואיכות של חינוך", sdg: "SDG 4" },
  { id: "income", nameHe: "הכנסה", ring: "social", about: "הכנסה ותעסוקה", sdg: "SDG 8" },
  { id: "peace", nameHe: "שלום", ring: "social", about: "ביטחון, צדק ומוסדות חזקים", sdg: "SDG 16" },
  { id: "political_voice", nameHe: "קול פוליטי", ring: "social", about: "השתתפות דמוקרטית", sdg: "SDG 16" },
  { id: "social_equity", nameHe: "שוויון חברתי", ring: "social", about: "צמצום פערים בין קבוצות", sdg: "SDG 10" },
  { id: "gender_equality", nameHe: "שוויון מגדרי", ring: "social", about: "שוויון בין נשים לגברים", sdg: "SDG 5" },
  { id: "housing", nameHe: "דיור", ring: "social", about: "דיור הולם ובר השגה", sdg: "SDG 11" },
  { id: "networks", nameHe: "רשתות", ring: "social", about: "קשרים חברתיים ותשתיות", sdg: "SDG 9" },
  { id: "energy", nameHe: "אנרגיה", ring: "social", about: "גישה לאנרגיה נקייה", sdg: "SDG 7" },
];

export const ecologicalDimensions: Dimension[] = [
  { id: "climate", nameHe: "שינוי אקלים", ring: "ecological", about: "פליטות פחמן והשפעה על האקלים", sdg: "SDG 13" },
  { id: "ocean", nameHe: "חמצון אוקיינוסים", ring: "ecological", about: "בריאות הים", sdg: "SDG 14" },
  { id: "chemical", nameHe: "זיהום כימי", ring: "ecological", about: "פסולת כימית ורעילה", sdg: "SDG 12" },
  { id: "nitrogen", nameHe: "עומס חנקן", ring: "ecological", about: "מחזורי חנקן וזרחן" },
  { id: "freshwater", nameHe: "מים מתוקים", ring: "ecological", about: "שאיבה ושימוש במים מתוקים", sdg: "SDG 6" },
  { id: "land", nameHe: "המרת קרקע", ring: "ecological", about: "שינוי בשימושי קרקע", sdg: "SDG 15" },
  { id: "biodiversity", nameHe: "ביו-מגוון", ring: "ecological", about: "אובדן מגוון ביולוגי", sdg: "SDG 15" },
  { id: "air", nameHe: "זיהום אוויר", ring: "ecological", about: "איכות האוויר", sdg: "SDG 11" },
  { id: "ozone", nameHe: "שכבת אוזון", ring: "ecological", about: "דלדול האוזון" },
];

export const allDimensions: Dimension[] = [...socialDimensions, ...ecologicalDimensions];
export const dimensionById = Object.fromEntries(allDimensions.map((d) => [d.id, d]));
