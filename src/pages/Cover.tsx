import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { cities } from "@/data/cities";
import { CEIL, FLOOR, ecologicalDimensions, socialDimensions } from "@/data/dimensions";

const CYCLE = 15;

/** אמנות הכריכה: חמש ערים כחמש טבעות נושמות, אחת בכל פעם */
const CoverArt = () => {
  const rings = useMemo(
    () =>
      cities.map((city, i) => {
        const inner = socialDimensions.map((d, k) => {
          const v = city.values[d.id] ?? 0;
          const a = (k / socialDimensions.length) * Math.PI * 2 - Math.PI / 2;
          return { a, r: 38 + (v / 100) * 30, short: v < FLOOR };
        });
        const outer = ecologicalDimensions.map((d, k) => {
          const v = city.values[d.id] ?? 0;
          const a = (k / ecologicalDimensions.length) * Math.PI * 2 - Math.PI / 2 + 0.2;
          return { a, r: 78 + Math.max(0, v - CEIL) * 0.6, over: v > CEIL };
        });
        return { id: city.id, name: city.nameHe, inner, outer, i };
      }),
    [],
  );
  const step = CYCLE / rings.length;
  return (
    <svg viewBox="-118 -118 236 236" role="img" aria-label="חמש ערים כחמש טבעות דונט" style={{ width: "100%", height: "100%" }}>
      <style>{`
        .cv-ring{transform-origin:0 0;animation:cv-breathe ${CYCLE}s ease-in-out infinite;opacity:0}
        @keyframes cv-breathe{0%{opacity:0;transform:scale(.96)}4%,15%{opacity:1;transform:scale(1)}19.5%,100%{opacity:0;transform:scale(.98)}}
        @media (prefers-reduced-motion: reduce){.cv-ring{animation:none}.cv-ring:first-of-type{opacity:1}}
      `}</style>
      <circle r="70" fill="none" stroke="hsl(153 45% 32% / .12)" strokeWidth="10" />
      <circle r="40" fill="none" stroke="#222" strokeWidth=".6" strokeDasharray="2 2" />
      <circle r="78" fill="none" stroke="#222" strokeWidth=".6" />
      {rings.map((t) => (
        <g key={t.id} className="cv-ring" style={{ animationDelay: `${t.i * step}s` }}>
          <path
            d={t.inner.map((n, k) => `${k ? "L" : "M"}${(Math.cos(n.a) * n.r).toFixed(1)},${(Math.sin(n.a) * n.r).toFixed(1)}`).join(" ") + "Z"}
            fill="hsl(153 45% 32% / .18)"
            stroke="hsl(153 45% 32%)"
            strokeWidth="1"
          />
          {t.inner
            .filter((n) => n.short)
            .map((n, k) => (
              <circle key={k} cx={Math.cos(n.a) * n.r} cy={Math.sin(n.a) * n.r} r="2.2" fill="hsl(3 62% 43%)" />
            ))}
          {t.outer.map((n, k) => (
            <line
              key={k}
              x1={Math.cos(n.a) * 78}
              y1={Math.sin(n.a) * 78}
              x2={Math.cos(n.a) * n.r}
              y2={Math.sin(n.a) * n.r}
              stroke={n.over ? "hsl(3 62% 43%)" : "#222"}
              strokeWidth={n.over ? 2 : 0.8}
              strokeLinecap="square"
            />
          ))}
          <text y="112" textAnchor="middle" fontSize="8" fill="#222" fontFamily="Rubik">
            {t.name}
          </text>
        </g>
      ))}
    </svg>
  );
};

const Cover = () => {
  const ref = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onOpen = (e: Event) => {
      e.preventDefault();
      navigate("/open");
    };
    el.addEventListener("cover-open", onOpen);
    return () => el.removeEventListener("cover-open", onOpen);
  }, [navigate]);
  return (
    <div className="cover">
      <app-cover ref={ref} src="./cover.json">
        <div slot="art" style={{ width: "100%", height: "100%" }}>
          <CoverArt />
        </div>
      </app-cover>
    </div>
  );
};

export default Cover;
