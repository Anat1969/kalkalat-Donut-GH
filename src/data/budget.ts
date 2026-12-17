export interface BudgetCategory {
  id: string;
  nameHe: string;
}

export const budgetCategories: BudgetCategory[] = [
  { id: "transport", nameHe: "תחבורה" },
  { id: "health", nameHe: "בריאות" },
  { id: "housing", nameHe: "דיור" },
  { id: "education", nameHe: "חינוך" },
  { id: "green_infra", nameHe: "תשתית ירוקה" },
];

/**
 * כמה נקודות זז כל ממד על כל נקודת אחוז של תקציב שעוברת לתחום.
 * רמת ידע: השערה. מקדמי כיוון מהגרסה הקודמת, לא אומדן אמפירי.
 */
export const budgetEffects: Record<string, Record<string, number>> = {
  transport: { climate: -0.12, air: -0.09, networks: 0.08, social_equity: 0.05 },
  housing: { housing: 0.18, social_equity: 0.07, gender_equality: 0.04 },
  health: { health: 0.15, income: 0.04, gender_equality: 0.03 },
  education: { education: 0.16, income: 0.06, gender_equality: 0.06, political_voice: 0.04 },
  green_infra: { climate: -0.1, biodiversity: -0.08, air: -0.09, land: -0.06 },
};

export type Allocation = Record<string, number>;

/** חלוקה שווה היא נקודת הייחוס: היא מתארת את העיר כפי שהיא היום */
export const EQUAL_SHARE = 100 / budgetCategories.length;
export const equalAllocation = (): Allocation =>
  Object.fromEntries(budgetCategories.map((c) => [c.id, EQUAL_SHARE]));
