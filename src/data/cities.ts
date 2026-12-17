import { measuredFor, type Measured } from "./measured";

export type Values = Record<string, number>;

export interface City {
  id: string;
  nameHe: string;
  /** הערך שמוצג: מדידה כשיש, הערכה כשאין */
  values: Values;
  /** ההערכות המקוריות, לכל הממדים */
  estimates: Values;
  /** הממדים המדודים, עם המקור והכלל */
  measured: Measured[];
}

/**
 * הערכות 0 עד 100 לכל ממד, כמות שהן מהגרסה הקודמת של האפליקציה.
 * רמת ידע: פרשנות. בערים בישראל מדידה של הלמ"ס מחליפה את ההערכה בכל ממד שיש לו מדידה (ראו measured.ts).
 */
const estimates: { id: string; nameHe: string; values: Values }[] = [
  { id: "tel-aviv", nameHe: "תל אביב", values: { food: 75, water: 82, health: 78, education: 80, income: 72, peace: 58, political_voice: 72, social_equity: 42, gender_equality: 62, housing: 18, networks: 85, energy: 58, climate: 72, ocean: 45, chemical: 48, nitrogen: 62, freshwater: 52, land: 78, biodiversity: 58, air: 65, ozone: 35 } },
  { id: "amsterdam", nameHe: "אמסטרדם", values: { food: 82, water: 92, health: 85, education: 88, income: 70, peace: 82, political_voice: 80, social_equity: 62, gender_equality: 75, housing: 35, networks: 90, energy: 55, climate: 68, ocean: 32, chemical: 38, nitrogen: 72, freshwater: 35, land: 48, biodiversity: 52, air: 42, ozone: 22 } },
  { id: "haifa", nameHe: "חיפה", values: { food: 70, water: 72, health: 74, education: 72, income: 55, peace: 52, political_voice: 60, social_equity: 45, gender_equality: 56, housing: 58, networks: 72, energy: 50, climate: 65, ocean: 55, chemical: 75, nitrogen: 60, freshwater: 50, land: 55, biodiversity: 52, air: 72, ozone: 32 } },
  { id: "beer-sheva", nameHe: "באר שבע", values: { food: 62, water: 60, health: 65, education: 65, income: 45, peace: 55, political_voice: 42, social_equity: 38, gender_equality: 48, housing: 72, networks: 58, energy: 45, climate: 52, ocean: 28, chemical: 42, nitrogen: 55, freshwater: 68, land: 40, biodiversity: 38, air: 48, ozone: 28 } },
  { id: "ashdod", nameHe: "אשדוד", values: { food: 64, water: 78, health: 68, education: 62, income: 44, peace: 52, political_voice: 45, social_equity: 38, gender_equality: 50, housing: 55, networks: 70, energy: 46, climate: 58, ocean: 55, chemical: 52, nitrogen: 58, freshwater: 52, land: 52, biodiversity: 45, air: 58, ozone: 28 } },
];

export const cities: City[] = estimates.map((c) => {
  const measured = measuredFor(c.id);
  return { id: c.id, nameHe: c.nameHe, estimates: c.values, measured, values: { ...c.values, ...Object.fromEntries(measured.map((m) => [m.dim, m.value])) } };
});

export const cityById = (id: string | null | undefined): City | undefined => cities.find((c) => c.id === id);
