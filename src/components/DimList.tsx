import { CEIL, FLOOR, type Dimension } from "@/data/dimensions";
import type { Values } from "@/data/cities";
import { overshootOf, shortfallOf } from "@/lib/insight";

interface Props {
  title: string;
  rule: string;
  dimensions: Dimension[];
  values: Values;
  hovered: string | null;
  onHover: (id: string | null) => void;
  onChange: (id: string, value: number) => void;
}

/** טור ממדים: כל שורה היא גם מד וגם ידית. הסימן על המסילה הוא הרצפה או התקרה. */
const DimList = ({ title, rule, dimensions, values, hovered, onHover, onChange }: Props) => {
  const social = dimensions[0]?.ring === "social";
  const mark = social ? FLOOR : CEIL;
  return (
    <section className="dims" aria-label={title}>
      <header className="dims-head">
        <h2>{title}</h2>
        <p>{rule}</p>
      </header>
      <ul>
        {dimensions.map((d) => {
          const v = values[d.id] ?? 0;
          const gap = social ? shortfallOf(v) : overshootOf(v);
          return (
            <li
              key={d.id}
              className={`dim${gap > 0 ? " is-problem" : ""}${hovered === d.id ? " is-active" : ""}`}
              onMouseEnter={() => onHover(d.id)}
              onMouseLeave={() => onHover(null)}
              title={d.about}
            >
              <span className="dim-name">{d.nameHe}</span>
              <span className="dim-track">
                <span className="dim-fill" style={{ width: `${social ? v : Math.min(v, mark)}%` }} />
                {gap > 0 && <span className="dim-miss" style={{ insetInlineStart: `${social ? v : mark}%`, width: `${gap}%` }} />}
                <span className="dim-mark" style={{ insetInlineStart: `${mark}%` }} />
                <input type="range" min={0} max={100} value={v} aria-label={d.nameHe} onChange={(e) => onChange(d.id, Number(e.target.value))} />
              </span>
              <span className="dim-val">{v}</span>
              <span className="dim-gap">{gap > 0 ? (social ? `−${gap}` : `+${gap}`) : ""}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default DimList;
