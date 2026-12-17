import { Link } from "react-router-dom";
import Conclusions from "@/components/Conclusions";
import Donut from "@/components/Donut";
import TopBar from "@/components/TopBar";
import { cityById } from "@/data/cities";
import { dimensionById, ecologicalDimensions, socialDimensions } from "@/data/dimensions";
import { filmScript, filmSettings } from "@/data/film";
import { dataSources, formatRaw, notFound } from "@/data/measured";
import { levelNames, sources, workTypes, works } from "@/data/works";
import { BlockView } from "@/pages/Works";
import { analyze, overshootOf, shortfallOf } from "@/lib/insight";

/** חבילת ההדפסה: כל התוצרים של אשדוד בגליל אחד. ייצוא ל-PDF דרך ההדפסה */
const Print = () => {
  const city = cityById("ashdod")!;
  const r = analyze(city.values, city.nameHe, city.measured.map((m) => m.dim));
  const scenes = filmScript();
  const dims = [...socialDimensions, ...ecologicalDimensions];
  return (
    <div className="print-all">
      <TopBar>
        <button type="button" className="btn btn-strong no-print" onClick={() => window.print()}>
          הדפסה
        </button>
      </TopBar>
      <main className="pa-main">
        <section className="pa-page pa-cover">
          <p className="kicker">כלכלת הדונט העירונית · חבילת הדפסה</p>
          <h1>
            <mark>{r.headline}</mark>
          </h1>
          <p className="lead">{r.explain}</p>
          <ol className="pa-toc">
            <li>הלוח: הדונט ו-21 הממדים</li>
            <li>מסקנות: יתרונות, חסרונות, התייעלות ודרכי פעולה</li>
            <li>מקורות: מה נמדד ומה נשאר הערכה</li>
            <li>יצירות: כתבה, מאמר, מסה ויצירה</li>
            <li>תסריט הסרטון</li>
          </ol>
          <p className="muted">{new Date().toLocaleDateString("he-IL")} · לפי Kate Raworth, Doughnut Economics (2017)</p>
        </section>

        <section className="pa-page">
          <p className="kicker">1 · הלוח</p>
          <div className="pa-board">
            <div className="pa-donut">
              <Donut values={city.values} title="הדונט של אשדוד" />
            </div>
            <ul className="pa-dims">
              {dims.map((d) => {
                const v = city.values[d.id] ?? 0;
                const gap = d.ring === "social" ? shortfallOf(v) : overshootOf(v);
                const m = city.measured.some((x) => x.dim === d.id);
                return (
                  <li key={d.id} className={gap > 0 ? "is-problem" : undefined}>
                    <i className={`src-dot${m ? " is-measured" : ""}`} /> {d.nameHe} <b>{v}</b>
                    {gap > 0 && <em>{d.ring === "social" ? `−${gap}` : `+${gap}`}</em>}
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="muted">ריבוע מלא הוא ממד מדוד, ריבוע ריק הוא הערכה. רצפה חברתית: 70. תקרה אקולוגית: 40.</p>
        </section>

        <section className="pa-page">
          <Conclusions cityId="ashdod" />
        </section>

        <section className="pa-page">
          <p className="kicker">3 · מקורות</p>
          <h2>מה נמדד, ואיך הומר לסולם</h2>
          <ul className="pa-measured">
            {city.measured.map((m) => (
              <li key={m.dim}>
                <b>{dimensionById[m.dim].nameHe} {m.value}</b>
                <span>{m.parts.map((p) => `${p.indicator.name} (${p.indicator.year}): ${formatRaw(p)}`).join("; ")}. ההמרה: {m.rule}.</span>
              </li>
            ))}
          </ul>
          <h2>הערכה: לא מצאתי מדידה</h2>
          <ul className="pa-measured">
            {dims
              .filter((d) => !city.measured.some((m) => m.dim === d.id))
              .map((d) => (
                <li key={d.id}>
                  <b>{d.nameHe} {city.values[d.id]}</b>
                  <span>{notFound[d.id] ?? "לא מצאתי מדידה ברמת עיר."}</span>
                </li>
              ))}
          </ul>
          <ol className="sources-list">
            {dataSources.map((s) => (
              <li key={s.id}>
                {s.title}. {s.detail}
              </li>
            ))}
          </ol>
        </section>

        {workTypes.map((t) => (
          <section key={t.id} className="pa-page pa-works">
            <p className="kicker">4 · יצירות · {t.name}, {t.engine}</p>
            {works
              .filter((w) => w.type === t.id)
              .map((w) => (
                <article key={w.id} className="pa-work">
                  <h2>{w.title}</h2>
                  <p className="work-lead">{w.lead}</p>
                  {w.certainty && <p className="muted">מד ודאות: {w.certainty.label}. {w.certainty.note}</p>}
                  <div className="work-body">
                    {w.blocks.map((b, i) => (
                      <BlockView key={i} b={b} srcIndex={(id) => w.sources.indexOf(id) + 1} />
                    ))}
                  </div>
                  <ol className="work-sources">
                    {w.sources.map((id) => (
                      <li key={id}>{sources[id].title}</li>
                    ))}
                  </ol>
                </article>
              ))}
          </section>
        ))}

        <section className="pa-page">
          <p className="kicker">5 · תסריט הסרטון</p>
          <h2>חזון, מטרה וכלי</h2>
          <p className="muted">
            קול {filmSettings.voice}, מהירות {filmSettings.tempo}, אופי: {filmSettings.tone}. אורך: {filmSettings.length}. רמת ידע: <span className="level level-dream">{levelNames.dream}</span> תסריט, לא סרטון מוגמר.
          </p>
          <ol className="pa-film">
            {scenes.map((s, i) => (
              <li key={i}>
                <b>{s.insight}</b>
                <span>{s.say}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <p className="no-print pa-back">
        <Link to="/open" className="btn">
          חזרה לפתיחה
        </Link>
      </p>
    </div>
  );
};

export default Print;
