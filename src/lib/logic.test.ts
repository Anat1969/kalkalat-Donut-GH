import { describe, expect, it } from "vitest";
import { cities } from "@/data/cities";
import { equalAllocation } from "@/data/budget";
import { analyze, totalGap } from "@/lib/insight";
import { applyBudget, bestAllocation, decodeAlloc, encodeAlloc, rebalance } from "@/lib/scenario";

const ashdod = cities.find((c) => c.id === "ashdod")!;

describe("תובנה", () => {
  it("מזהה את החור העמוק של אשדוד", () => {
    const r = analyze(ashdod.values, ashdod.nameHe);
    expect(r.headline).toBe("אשדוד: שוויון חברתי, החור העמוק בדונט");
    expect(r.shortfalls.length).toBe(10);
    expect(r.overshoots.length).toBe(8);
    expect(r.socialScore).toBe(56);
    expect(r.ecoScore).toBe(51);
  });
});

describe("תרחיש תקציב", () => {
  it("חלוקה שווה לא משנה את העיר", () => {
    expect(applyBudget(ashdod.values, equalAllocation())).toEqual(ashdod.values);
  });
  it("שקל שזז הוא גם ויתור", () => {
    const v = applyBudget(ashdod.values, { transport: 0, health: 0, housing: 100, education: 0, green_infra: 0 });
    expect(v.housing).toBeGreaterThan(ashdod.values.housing);
    expect(v.health).toBeLessThan(ashdod.values.health);
  });
  it("איזון מחדש שומר על סכום 100", () => {
    const a = rebalance(equalAllocation(), "housing", 47);
    expect(Object.values(a).reduce((x, y) => x + y, 0)).toBe(100);
    expect(a.housing).toBe(47);
  });
  it("ההקצאה הממונפת לא גרועה מחלוקה שווה, בכל עיר", () => {
    for (const c of cities) {
      const best = bestAllocation(c.values);
      expect(best.gap).toBeLessThanOrEqual(totalGap(c.values));
      expect(Object.values(best.alloc).reduce((x, y) => x + y, 0)).toBe(100);
    }
  });
  it("קידוד לכתובת הוא הפיך", () => {
    const a = { transport: 10, health: 15, housing: 40, education: 25, green_infra: 10 };
    expect(decodeAlloc(encodeAlloc(a))).toEqual(a);
    expect(decodeAlloc("1-2-3")).toBeNull();
  });
});
