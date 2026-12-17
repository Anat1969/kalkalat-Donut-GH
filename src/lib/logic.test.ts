import { describe, expect, it } from "vitest";
import { sources, workTypes, works } from "@/data/works";
import { cities } from "@/data/cities";
import { overScale as airScale, indicators, rules } from "@/data/measured";
import { equalAllocation } from "@/data/budget";
import { analyze, totalGap } from "@/lib/insight";
import { applyBudget, bestAllocation, decodeAlloc, encodeAlloc, rebalance } from "@/lib/scenario";

const ashdod = cities.find((c) => c.id === "ashdod")!;

describe("תובנה", () => {
  it("הכותרת של אשדוד נבחרת מתוך הממדים המדודים", () => {
    const ids = ashdod.measured.map((m) => m.dim);
    const r = analyze(ashdod.values, ashdod.nameHe, ids);
    expect(r.headline).toBe("אשדוד: זיהום אוויר פורץ את התקרה");
    expect(ids).toContain("air");
    expect(r.totalGap).toBe(190);
    expect(r.shortfalls.length).toBe(7);
    expect(r.overshoots.length).toBe(8);
    expect(r.socialScore).toBe(67);
    expect(r.ecoScore).toBe(50);
  });
  it("בלי ממדים מדודים הכותרת נבחרת מכל הממדים", () => {
    expect(analyze(ashdod.values, ashdod.nameHe).headline).toBe("אשדוד: אנרגיה, החור העמוק בדונט");
  });
});

describe("נתונים מדודים", () => {
  it("אשדוד: עשרה ממדים מדודים, והמדידה גוברת על ההערכה", () => {
    expect(ashdod.measured.length).toBe(14);
    const byDim = Object.fromEntries(ashdod.measured.map((m) => [m.dim, m.value]));
    expect(byDim).toEqual({ health: 72, education: 54, income: 59, peace: 53, political_voice: 64, gender_equality: 76, housing: 72, networks: 85, water: 100, air: 62, social_equity: 59, freshwater: 44, land: 43, climate: 60 });
    for (const m of ashdod.measured) expect(ashdod.values[m.dim]).toBe(m.value);
    expect(ashdod.values.energy).toBe(ashdod.estimates.energy);
  });
  it("כל כלל נשען על מדד קיים, וכל ערך בין 0 ל-100", () => {
    for (const r of rules) for (const u of r.uses) expect(indicators.some((i) => i.id === u), u).toBe(true);
    for (const c of cities) for (const m of c.measured) {
      expect(m.value).toBeGreaterThanOrEqual(0);
      expect(m.value).toBeLessThanOrEqual(100);
    }
  });
  it("סולם האוויר: היעד הוא התקרה, והסולם מתמלא בפי 4", () => {
    expect(airScale(0.5)).toBe(20);
    expect(airScale(1)).toBe(40);
    expect(airScale(2)).toBe(60);
    expect(airScale(4)).toBe(100);
  });
  it("עיר שחסר לה מדד נשארת בהערכה, ועיר בלי מדידות נשארת כולה הערכה", () => {
    const haifa = cities.find((c) => c.id === "haifa")!;
    expect(haifa.measured.some((m) => m.dim === "gender_equality")).toBe(false);
    expect(haifa.values.gender_equality).toBe(haifa.estimates.gender_equality);
    const ams = cities.find((c) => c.id === "amsterdam")!;
    expect(ams.measured.length).toBe(0);
    expect(ams.values).toEqual(ams.estimates);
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


describe("יצירות", () => {
  it("שלוש מכל סוג", () => {
    for (const t of workTypes) expect(works.filter((w) => w.type === t.id).length).toBe(3);
  });
  it("אין עובדה בלי מקור, ואין מקור שלא קיים", () => {
    for (const w of works) {
      for (const b of w.blocks) {
        if (b.level === "fact") expect(b.src, `${w.id}: ${b.t}`).toBeTruthy();
        if (b.src) {
          expect(sources[b.src], b.src).toBeTruthy();
          expect(w.sources).toContain(b.src);
        }
      }
      if (w.derivedFrom) expect(works.some((x) => x.id === w.derivedFrom)).toBe(true);
      if (w.type === "paper") expect(w.certainty).toBeTruthy();
    }
  });
  it("אין מספר חסר בטקסטים", () => {
    expect(JSON.stringify(works)).not.toMatch(/undefined|NaN/);
  });
});

import { conclusionsFor, theory } from "@/data/conclusions";
import { filmScript } from "@/data/film";
import { ashdodGhg } from "@/data/measured";
import { icons, topicOf } from "@/data/topics";
import { allDimensions as allDims } from "@/data/dimensions";

describe("שפה חזותית ומסקנות", () => {
  it("לכל ממד יש אייקון ונושא", () => {
    for (const d of allDims) {
      expect(icons[d.id], d.id).toBeTruthy();
      expect(topicOf(d.id).dims).toContain(d.id);
    }
  });
  it("ארבעה סעיפי מסקנות, ולכל משפט רמת ידע", () => {
    const s = conclusionsFor("ashdod");
    expect(s.map((x) => x.id)).toEqual(["pros", "cons", "efficiency", "actions"]);
    for (const sec of s) for (const i of [...sec.concept, ...sec.city]) expect(["fact", "read", "guess", "dream"]).toContain(i.level);
    expect(theory.length).toBe(4);
  });
  it("פירוט הפליטות מסתכם לסך שבמסמך העירייה", () => {
    expect(ashdodGhg.reduce((a, g) => a + g.tons, 0)).toBe(3452718);
  });
  it("תסריט הסרטון: שמונה סצנות עם המספרים מהנתונים", () => {
    const f = filmScript();
    expect(f.length).toBe(8);
    expect(f[4].say).toContain("190");
  });
});
