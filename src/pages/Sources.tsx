import { Link, useSearchParams } from "react-router-dom";
import NextStep from "@/components/NextStep";
import TopBar from "@/components/TopBar";
import { cities, cityById } from "@/data/cities";
import { formatRaw, notFound, sourceById } from "@/data/measured";
import { allDimensions } from "@/data/dimensions";

/** דף המקורות: לכל ממד של העיר, מה נמדד, מתי, ואיך הומר לסולם. ומה נשאר הערכה. */
const Sources = () => {
  const [params, setParams] = useSearchParams();
  const city = cityById(params.get("city")) ?? cityById("ashdod")!;
  const rows = allDimensions.map((d) => ({ d, m: city.measured.find((x) => x.dim === d.id) }));
  const measured = rows.filter((r) => r.m);
  const estimated = rows.filter((r) => !r.m);
  const used = [...new Set(measured.flatMap((r) => r.m!.parts.map((p) => p.indicator.source)))];

  return (
    <div className="sources">
      <TopBar />
      <main className="sources-main">
        <nav className="cities" aria-label="בחירת עיר">
          {cities.map((c) => (
            <button key={c.id} type="button" className={c.id === city.id ? "is-on" : undefined} onClick={() => setParams({ city: c.id }, { replace: true })}>
              {c.nameHe}
            </button>
          ))}
        </nav>

        <h1>
          <mark>
            {city.nameHe}: {measured.length} מתוך {allDimensions.length} ממדים מדודים
          </mark>
        </h1>
        <p className="sources-lead">
          {measured.length > 0
            ? "מדידה מחליפה הערכה בכל ממד שנמצא לו מקור ברמת עיר. בשאר הממדים חיפשתי ולא מצאתי, והם נשארים הערכה."
            : "לעיר הזו אין באפליקציה מדידות. כל הערכים הם הערכות."}
        </p>

        {measured.length > 0 && (
          <section>
            <h2>
              <i className="src-dot is-measured" /> מדוד
            </h2>
            <div className="src-table" role="table">
              <div className="src-row src-head" role="row">
                <span>ממד</span>
                <span>
                  מה נמדד <span className="level level-fact">עובדה</span>
                </span>
                <span>
                  ההמרה לסולם <span className="level level-read">פרשנות</span>
                </span>
                <span>בדונט</span>
                <span>ההערכה הקודמת</span>
              </div>
              {measured.map(({ d, m }) => (
                <div className="src-row" role="row" key={d.id}>
                  <b>{d.nameHe}</b>
                  <span>
                    {m!.parts.map((p) => (
                      <span className="src-part" key={p.indicator.id}>
                        {p.indicator.name}, {p.indicator.year}: <b dir="ltr">{formatRaw(p)}</b>
                        <sup>{used.indexOf(p.indicator.source) + 1}</sup>
                      </span>
                    ))}
                  </span>
                  <span>{m!.rule}</span>
                  <b className="src-num">{m!.value}</b>
                  <span className="src-num muted">{city.estimates[d.id]}</span>
                </div>
              ))}
            </div>
            <p className="sources-cite">
              <span className="level level-fact">עובדה</span> המקורות, לפי המספר שליד כל מדידה:
            </p>
            <ol className="sources-list">
              {used.map((id) => {
                const s = sourceById(id);
                return (
                  <li key={id}>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.title}
                    </a>
                    . {s.detail}.
                  </li>
                );
              })}
              {used.includes("ashdod-climate") && (
                <li>
                  <a href={sourceById("mevaker").url} target="_blank" rel="noreferrer">
                    {sourceById("mevaker").title}
                  </a>
                  . {sourceById("mevaker").detail}.
                </li>
              )}
            </ol>
            <p className="sources-cite">
              <span className="level level-read">פרשנות</span> ההמרה לסולם 0 עד 100 היא החלטה של האפליקציה, לא של המקורות. בזיהום אוויר ובאקלים עמידה בערך היעד שווה לתקרה (40), והסולם מתמלא בפי 4 מהיעד. במים אין ערך יעד רשמי, ולכן התקרה היא הממוצע הארצי.
            </p>
          </section>
        )}

        <section>
          <h2>
            <i className="src-dot" /> הערכה: לא מצאתי מדידה
          </h2>
          <div className="src-table" role="table">
            {estimated.map(({ d }) => (
              <div className="src-row src-row-est" role="row" key={d.id}>
                <b>{d.nameHe}</b>
                <span>{measured.length > 0 ? (notFound[d.id] ?? "לא מצאתי מדידה ברמת עיר.") : "לא חיפשתי מדידות לעיר הזו."}</span>
                <span className="src-num muted">{city.estimates[d.id]}</span>
              </div>
            ))}
          </div>
          <p className="sources-cite">
            <span className="level level-read">פרשנות</span> הערכים של הממדים האלה עברו כמות שהם מהגרסה הקודמת של האפליקציה, ואין להם מקור מתועד.
          </p>
        </section>

        <Link to={`/tool?city=${city.id}`} className="btn btn-strong">
          לפתוח את הלוח על {city.nameHe}
        </Link>
        <NextStep to="/insights" label="מסקנות: יתרונות, חסרונות, התייעלות ופעולה" />
      </main>
    </div>
  );
};

export default Sources;
