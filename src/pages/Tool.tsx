import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Budget from "@/components/Budget";
import FocusRail from "@/components/FocusRail";
import DimList from "@/components/DimList";
import Donut from "@/components/Donut";
import TopBar from "@/components/TopBar";
import { equalAllocation } from "@/data/budget";
import { cities, cityById, type Values } from "@/data/cities";
import { allDimensions, ecologicalDimensions, socialDimensions } from "@/data/dimensions";
import { analyze, caveatFor } from "@/lib/insight";
import { applyBudget, bestAllocation, decodeAlloc, encodeAlloc, isEqual, rebalance } from "@/lib/scenario";

const VIEWS = [
  { id: "all", label: "הכול" },
  { id: "social", label: "רצפה חברתית" },
  { id: "eco", label: "תקרה אקולוגית" },
  { id: "budget", label: "תקציב" },
];

const Tool = () => {
  const [params, setParams] = useSearchParams();
  const city = cityById(params.get("city")) ?? cities[0];
  const vs = cityById(params.get("vs"));
  const view = VIEWS.some((v) => v.id === params.get("v")) ? (params.get("v") as string) : "all";
  const alloc = useMemo(() => decodeAlloc(params.get("b")) ?? equalAllocation(), [params]);
  const [overrides, setOverrides] = useState<Values>({});
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => setOverrides({}), [city.id]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    if (!next.get("city")) next.set("city", city.id);
    setParams(next, { replace: true });
  };

  const base = useMemo(() => ({ ...city.values, ...overrides }), [city, overrides]);
  const budgetActive = !isEqual(alloc);
  const scenario = useMemo(() => (budgetActive ? applyBudget(base, alloc) : base), [base, alloc, budgetActive]);
  const edited = Object.keys(overrides).length > 0;

  const measuredIds = useMemo(() => city.measured.map((m) => m.dim), [city]);
  const now = useMemo(() => analyze(scenario, city.nameHe, measuredIds), [scenario, city, measuredIds]);
  const before = useMemo(() => analyze(base, city.nameHe, measuredIds), [base, city, measuredIds]);

  const ghost = vs ? vs.values : budgetActive ? base : null;
  const ghostLabel = vs ? vs.nameHe : budgetActive ? "לפני התרחיש" : null;

  const gaps = useMemo(() => {
    if (!vs) return [];
    return allDimensions
      .map((d) => ({ d, a: scenario[d.id] ?? 0, b: vs.values[d.id] ?? 0 }))
      .map((x) => ({ ...x, diff: x.a - x.b }))
      .sort((x, y) => Math.abs(y.diff) - Math.abs(x.diff))
      .slice(0, 5);
  }, [vs, scenario]);

  const topNote = measuredIds.length > 0 ? " הכותרת נבחרת מתוך הממדים המדודים." : "";
  const caveat = caveatFor(city.measured.length, allDimensions.length) + topNote;

  const setValue = (id: string, value: number) => setOverrides((o) => ({ ...o, [id]: value }));

  return (
    <div className="tool">
      <TopBar />

      <div className="print-head">
        <h1>{city.nameHe}: דוח כלכלת הדונט</h1>
        <p>
          {new Date().toLocaleDateString("he-IL")} · לפי Kate Raworth, Doughnut Economics (2017) · {caveat}
        </p>
      </div>

      <div className="strip">
        <nav className="cities no-print" aria-label="בחירת עיר">
          {cities.map((c) => (
            <button key={c.id} type="button" className={c.id === city.id ? "is-on" : undefined} onClick={() => update({ city: c.id, vs: vs?.id === c.id ? null : (vs?.id ?? null) })}>
              {c.nameHe}
            </button>
          ))}
        </nav>
        <div className="headline">
          <h1>
            <mark>{now.headline}</mark>
          </h1>
          <p>{now.explain}</p>
          <details className="fold-mini">
            <summary>על הנתונים</summary>
            <p>
              <span className="level level-read">פרשנות</span> {caveat}
              {(budgetActive || edited) && " המסך מציג תרחיש, לא את נתוני העיר."}
            </p>
          </details>
        </div>
        <div className="strip-actions no-print">
          <label className="vs">
            מול
            <select value={vs?.id ?? ""} onChange={(e) => update({ vs: e.target.value || null })}>
              <option value="">בלי השוואה</option>
              {cities
                .filter((c) => c.id !== city.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameHe}
                  </option>
                ))}
            </select>
          </label>
          {edited && (
            <button type="button" className="btn" onClick={() => setOverrides({})}>
              חזרה לנתוני העיר
            </button>
          )}
          <button type="button" className="btn" onClick={() => window.print()}>
            ייצוא PDF
          </button>
        </div>
      </div>

      <main className="board" data-v={view}>
        <DimList
          title="רצפה חברתית"
          rule="צורך מולא מ-70 ומעלה. מתחת: חור בדונט."
          dimensions={socialDimensions}
          values={scenario}
          measured={city.measured}
          hovered={hovered}
          onHover={setHovered}
          onChange={setValue}
        />

        <div className="center">
          <FocusRail label="מה להציג" options={VIEWS} value={view} onChange={(id) => update({ v: id === "all" ? null : id })} />
          <div className="donut-wrap">
            <Donut values={scenario} ghost={ghost} hovered={hovered} onHover={setHovered} title={`הדונט של ${city.nameHe}`} />
          </div>
          <ul className="legend">
            <li>
              <i className="sw sw-safe" /> המרחב הבטוח: בין הרצפה לתקרה
            </li>
            <li>
              <i className="sw sw-gap" /> אדום: חוסר פנימה, חריגה החוצה. האורך הוא גודל הפער
            </li>
            <li>
              <i className="src-dot is-measured" /> מדוד <i className="src-dot" /> הערכה ·{" "}
              <Link to={`/sources?city=${city.id}`} className="legend-link no-print">
                המקור לכל ממד
              </Link>
            </li>
            {ghostLabel && (
              <li>
                <i className="sw sw-ghost" /> קו מקווקו: {ghostLabel}
              </li>
            )}
          </ul>
          <div className="scores">
            <div>
              <b>{now.socialScore}</b>
              <span>ממוצע הרצפה החברתית{budgetActive && now.socialScore !== before.socialScore ? ` (היה ${before.socialScore})` : ""}</span>
            </div>
            <div>
              <b>{now.ecoScore}</b>
              <span>ממוצע העומס האקולוגי{budgetActive && now.ecoScore !== before.ecoScore ? ` (היה ${before.ecoScore})` : ""}</span>
            </div>
            {vs && (
              <div className="gaps">
                <span>הפערים הגדולים מול {vs.nameHe}:</span>
                {gaps.map((g) => (
                  <em key={g.d.id}>
                    {g.d.nameHe} <bdi dir="ltr">{g.diff > 0 ? "+" : "−"}{Math.abs(g.diff)}</bdi>
                  </em>
                ))}
              </div>
            )}
          </div>
        </div>

        <DimList
          title="תקרה אקולוגית"
          rule="לחץ בטוח עד 40. מעל: חריגה מהתקרה."
          dimensions={ecologicalDimensions}
          values={scenario}
          measured={city.measured}
          hovered={hovered}
          onHover={setHovered}
          onChange={setValue}
        />
      </main>

      <Budget
        alloc={alloc}
        base={base}
        scenario={scenario}
        baseGap={before.totalGap}
        scenarioGap={now.totalGap}
        active={budgetActive}
        onMove={(id, v) => {
          const next = rebalance(alloc, id, v);
          update({ b: isEqual(next) ? null : encodeAlloc(next) });
        }}
        onBest={() => update({ b: encodeAlloc(bestAllocation(base).alloc) })}
        onReset={() => update({ b: null })}
      />
    </div>
  );
};

export default Tool;
