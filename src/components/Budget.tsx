import { budgetCategories, type Allocation } from "@/data/budget";
import { dimensionById } from "@/data/dimensions";
import type { Values } from "@/data/cities";

interface Props {
  alloc: Allocation;
  base: Values;
  scenario: Values;
  baseGap: number;
  scenarioGap: number;
  active: boolean;
  onMove: (id: string, value: number) => void;
  onBest: () => void;
  onReset: () => void;
}

/** סימולטור התקציב: 100 שקלים, חמישה תחומים. כל שקל שזז הוא גם ויתור. */
const Budget = ({ alloc, base, scenario, baseGap, scenarioGap, active, onMove, onBest, onReset }: Props) => {
  const changes = Object.keys(base)
    .map((id) => ({ id, delta: (scenario[id] ?? 0) - (base[id] ?? 0), ring: dimensionById[id]?.ring }))
    .filter((c) => c.delta !== 0)
    .map((c) => ({ ...c, good: c.ring === "social" ? c.delta > 0 : c.delta < 0 }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 6);
  const diff = scenarioGap - baseGap;

  return (
    <section className="budget no-print" aria-label="סימולטור תקציב">
      <div className="budget-head">
        <h2>
          100 שקלים של תקציב: <b>לאן?</b>
        </h2>
        <p>
          <span className="level level-guess">השערה</span> כיוון השפעה, לא תחזית. חלוקה שווה היא העיר של היום.
        </p>
      </div>

      <div className="budget-sliders">
        {budgetCategories.map((c) => {
          const v = Math.round(alloc[c.id] ?? 0);
          return (
            <label key={c.id} className="budget-row">
              <span className="budget-name">{c.nameHe}</span>
              <span className="budget-track">
                <span className="budget-fill" style={{ width: `${v}%` }} />
                <span className="budget-mark" />
                <input type="range" min={0} max={100} value={v} onChange={(e) => onMove(c.id, Number(e.target.value))} />
              </span>
              <span className="budget-val">{v}</span>
            </label>
          );
        })}
      </div>

      <div className="budget-result">
        {active ? (
          <>
            <p className="budget-verdict">
              {diff < 0 ? (
                <>
                  התרחיש <b className="good">סוגר {-diff} נק׳</b> מהפער: {baseGap} ← {scenarioGap}
                </>
              ) : diff > 0 ? (
                <>
                  התרחיש <b className="bad">פותח {diff} נק׳</b> של פער: {baseGap} ← {scenarioGap}
                </>
              ) : (
                <>התרחיש מזיז ממדים, והפער הכולל נשאר {baseGap}</>
              )}
            </p>
            <ul className="chips">
              {changes.map((c) => (
                <li key={c.id} className={c.good ? "good" : "bad"}>
                  {dimensionById[c.id]?.nameHe} <bdi dir="ltr">{c.delta > 0 ? "+" : "−"}{Math.abs(c.delta)}</bdi>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="budget-verdict muted">הזיזו תחום אחד: השאר מתכווצים, והדונט מראה מה הרווחתם ועל מה ויתרתם.</p>
        )}
        <div className="budget-actions">
          <button type="button" className="btn btn-strong" onClick={onBest} title="החלוקה שמשאירה הכי מעט נקודות מחוץ לדונט">
            ההקצאה הממונפת
          </button>
          <button type="button" className="btn" onClick={onReset} disabled={!active}>
            איפוס
          </button>
        </div>
      </div>
    </section>
  );
};

export default Budget;
