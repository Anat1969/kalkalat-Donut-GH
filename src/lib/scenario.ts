import { EQUAL_SHARE, budgetCategories, budgetEffects, equalAllocation, type Allocation } from "@/data/budget";
import type { Values } from "@/data/cities";
import { totalGap } from "@/lib/insight";

const clamp = (v: number) => Math.max(0, Math.min(100, v));

/**
 * מחיל הקצאת תקציב על ערכי העיר.
 * ההשפעה נמדדת ביחס לחלוקה שווה: תחום שקיבל יותר משפר את הממדים שלו,
 * ותחום שקיבל פחות מרע אותם. כך כל שקל שזז הוא גם ויתור.
 */
export function applyBudget(base: Values, alloc: Allocation): Values {
  const out: Values = { ...base };
  for (const cat of budgetCategories) {
    const shift = (alloc[cat.id] ?? EQUAL_SHARE) - EQUAL_SHARE;
    if (!shift) continue;
    for (const [dim, coef] of Object.entries(budgetEffects[cat.id] ?? {})) {
      if (out[dim] === undefined) continue;
      out[dim] = out[dim] + coef * shift;
    }
  }
  for (const k of Object.keys(out)) out[k] = Math.round(clamp(out[k]));
  return out;
}

export const isEqual = (alloc: Allocation) =>
  budgetCategories.every((c) => Math.abs((alloc[c.id] ?? EQUAL_SHARE) - EQUAL_SHARE) < 0.5);

/** מזיז תחום אחד ומחלק מחדש את השאר באותו יחס, כך שהסכום נשאר 100 */
export function rebalance(alloc: Allocation, id: string, value: number): Allocation {
  const v = Math.round(clamp(value));
  const others = budgetCategories.filter((c) => c.id !== id);
  const rest = 100 - v;
  const sumOthers = others.reduce((a, c) => a + (alloc[c.id] ?? 0), 0);
  const next: Allocation = { [id]: v };
  let used = 0;
  others.forEach((c, i) => {
    const share = sumOthers > 0 ? (alloc[c.id] ?? 0) / sumOthers : 1 / others.length;
    const x = i === others.length - 1 ? rest - used : Math.round(rest * share);
    next[c.id] = Math.max(0, x);
    used += next[c.id];
  });
  return next;
}

/**
 * ההקצאה הממונפת: מכל החלוקות בקפיצות של 5 שסכומן 100,
 * זו שמשאירה הכי מעט נקודות מחוץ לדונט.
 */
export function bestAllocation(base: Values, step = 5): { alloc: Allocation; gap: number } {
  const ids = budgetCategories.map((c) => c.id);
  let best = { alloc: equalAllocation(), gap: totalGap(applyBudget(base, equalAllocation())) };
  const walk = (i: number, left: number, cur: number[]) => {
    if (i === ids.length - 1) {
      const alloc = Object.fromEntries(ids.map((id, k) => [id, k === i ? left : cur[k]]));
      const gap = totalGap(applyBudget(base, alloc));
      if (gap < best.gap) best = { alloc, gap };
      return;
    }
    for (let x = 0; x <= left; x += step) walk(i + 1, left - x, [...cur, x]);
  };
  walk(0, 100, []);
  return best;
}

/** קידוד ההקצאה לכתובת: חמישה מספרים שלמים מופרדים במקף */
export const encodeAlloc = (alloc: Allocation) => budgetCategories.map((c) => Math.round(alloc[c.id] ?? 0)).join("-");

export function decodeAlloc(s: string | null): Allocation | null {
  if (!s) return null;
  const parts = s.split("-").map(Number);
  if (parts.length !== budgetCategories.length || parts.some((n) => !Number.isFinite(n) || n < 0 || n > 100)) return null;
  if (Math.abs(parts.reduce((a, b) => a + b, 0) - 100) > 1) return null;
  return Object.fromEntries(budgetCategories.map((c, i) => [c.id, parts[i]]));
}
