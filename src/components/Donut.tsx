import { CEIL, FLOOR, ecologicalDimensions, socialDimensions, type Dimension } from "@/data/dimensions";
import type { Values } from "@/data/cities";
import { overshootOf, shortfallOf, totalGap } from "@/lib/insight";

/** גיאומטריה אחת לכל הדונטים באפליקציה: אותו קנה מידה, נקודה אחת שווה אותו אורך */
const R = { hole: 46, floor: 122, ceil: 172, max: 238 };
const PER_POINT_IN = (R.floor - R.hole) / FLOOR;
const PER_POINT_OUT = (R.max - R.ceil) / (100 - CEIL);
const PAD = 2.4;

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)] as const;
};

const wedge = (r1: number, r2: number, a1: number, a2: number) => {
  const [x1, y1] = polar(r2, a1);
  const [x2, y2] = polar(r2, a2);
  const [x3, y3] = polar(r1, a2);
  const [x4, y4] = polar(r1, a1);
  const large = a2 - a1 > 180 ? 1 : 0;
  const f = (n: number) => n.toFixed(2);
  return `M${f(x1)},${f(y1)}A${r2},${r2} 0 ${large} 1 ${f(x2)},${f(y2)}L${f(x3)},${f(y3)}A${r1},${r1} 0 ${large} 0 ${f(x4)},${f(y4)}Z`;
};

interface Seg {
  dim: Dimension;
  a1: number;
  a2: number;
  mid: number;
}

const segments = (dims: Dimension[]): Seg[] => {
  const span = 360 / dims.length;
  return dims.map((dim, i) => {
    const a1 = i * span - 90 + PAD / 2;
    const a2 = (i + 1) * span - 90 - PAD / 2;
    return { dim, a1, a2, mid: (a1 + a2) / 2 };
  });
};

const SOCIAL = segments(socialDimensions);
const ECO = segments(ecologicalDimensions);

const gapRange = (dim: Dimension, v: number): [number, number] | null => {
  if (dim.ring === "social") {
    const g = shortfallOf(v);
    return g > 0 ? [R.floor - g * PER_POINT_IN, R.floor] : null;
  }
  const g = overshootOf(v);
  return g > 0 ? [R.ceil, R.ceil + g * PER_POINT_OUT] : null;
};

interface Props {
  values: Values;
  /** סט ערכים להשוואה: מצויר כקו מקווקו מעל הדונט */
  ghost?: Values | null;
  hovered?: string | null;
  onHover?: (id: string | null) => void;
  /** דונט קטן לסדרה: בלי תוויות ובלי ריחוף */
  mini?: boolean;
  title?: string;
}

const Label = ({ seg, r, problem, active }: { seg: Seg; r: number; problem: boolean; active: boolean }) => {
  const [x, y] = polar(r, seg.mid);
  const words = seg.dim.nameHe.split(" ");
  const lines = words.length > 1 ? [words[0], words.slice(1).join(" ")] : words;
  return (
    <text
      x={x}
      y={y - (lines.length - 1) * 6.5}
      textAnchor="middle"
      dominantBaseline="central"
      direction="rtl"
      className={`donut-label${problem ? " is-problem" : ""}${active ? " is-active" : ""}`}
    >
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i ? 13 : 0}>
          {l}
        </tspan>
      ))}
    </text>
  );
};

const Donut = ({ values, ghost, hovered, onHover, mini, title }: Props) => {
  const gap = totalGap(values);
  const view = mini ? "-246 -246 492 492" : "-300 -278 600 556";
  const all = [...SOCIAL, ...ECO];
  return (
    <svg viewBox={view} className={`donut${mini ? " donut-mini" : ""}`} role="img" aria-label={title ?? "דונט עירוני"}>
      {/* המרחב הבטוח והצודק: הטבעת שבין הרצפה לתקרה */}
      <circle r={(R.floor + R.ceil) / 2} className="donut-safe" strokeWidth={R.ceil - R.floor} />
      <circle r={R.floor} className="donut-line" />
      <circle r={R.ceil} className="donut-line" />
      <circle r={R.hole} className="donut-limit" />
      <circle r={R.max} className="donut-limit" />

      {all.map((s) => {
        const v = values[s.dim.id] ?? 0;
        const range = gapRange(s.dim, v);
        const isSocial = s.dim.ring === "social";
        const active = hovered === s.dim.id;
        return (
          <g key={s.dim.id} className={active ? "is-active" : undefined}>
            {range && <path d={wedge(range[0], range[1], s.a1, s.a2)} className="donut-gap" />}
            {!mini && (
              <path
                d={isSocial ? wedge(R.hole, R.ceil - (R.ceil - R.floor) / 2, s.a1, s.a2) : wedge(R.ceil - (R.ceil - R.floor) / 2, R.max, s.a1, s.a2)}
                className="donut-hit"
                onMouseEnter={() => onHover?.(s.dim.id)}
                onMouseLeave={() => onHover?.(null)}
              >
                <title>{`${s.dim.nameHe}: ${v}. ${s.dim.about}`}</title>
              </path>
            )}
          </g>
        );
      })}

      {ghost &&
        all.map((s) => {
          const range = gapRange(s.dim, ghost[s.dim.id] ?? 0);
          const isSocial = s.dim.ring === "social";
          const r = range ? (isSocial ? range[0] : range[1]) : isSocial ? R.floor : R.ceil;
          const [x1, y1] = polar(r, s.a1);
          const [x2, y2] = polar(r, s.a2);
          return <path key={s.dim.id} d={`M${x1.toFixed(2)},${y1.toFixed(2)}A${r},${r} 0 0 1 ${x2.toFixed(2)},${y2.toFixed(2)}`} className="donut-ghost" />;
        })}

      {!mini &&
        SOCIAL.map((s) => (
          <Label key={s.dim.id} seg={s} r={(R.floor + R.ceil) / 2} problem={shortfallOf(values[s.dim.id] ?? 0) > 0} active={hovered === s.dim.id} />
        ))}
      {!mini &&
        ECO.map((s) => (
          <Label key={s.dim.id} seg={s} r={R.max + 22} problem={overshootOf(values[s.dim.id] ?? 0) > 0} active={hovered === s.dim.id} />
        ))}

      <text y={mini ? 2 : -3} textAnchor="middle" dominantBaseline="central" className="donut-total">
        {gap}
      </text>
      {!mini && (
        <text y={20} textAnchor="middle" className="donut-total-cap" direction="rtl">
          נק׳ בחוץ
        </text>
      )}
    </svg>
  );
};

export default Donut;
