import { Fragment, useMemo } from "react";
import { Link } from "react-router-dom";
import Donut from "@/components/Donut";
import TopBar from "@/components/TopBar";
import { cities } from "@/data/cities";
import { ecologicalDimensions, socialDimensions } from "@/data/dimensions";
import { CAVEAT, analyze, overshootOf, shortfallOf } from "@/lib/insight";
import { bestAllocation } from "@/lib/scenario";

const pages = [
  { name: "כריכה", role: "רגש", text: "חמש ערים כחמש טבעות נושמות. נקודה אדומה היא צורך שלא מולא.", to: "/" },
  { name: "פתיחה", role: "רוח", text: "למה דונט, איך קוראים אותו, ומה כל דף עושה.", to: "/open" },
  { name: "הלוח", role: "שכל", text: "21 ממדים, תרחיש תקציב והשוואה בין ערים. כל מצב נשמר בכתובת.", to: "/tool" },
  { name: "מסקנות", role: "כיוון", text: "יתרונות, חסרונות, התייעלות ודרכי פעולה: הקונספט, ואשדוד.", to: "/insights" },
  { name: "מקורות", role: "ראיה", text: "לכל ממד: מה נמדד, באיזו שנה, ואיך הומר לסולם. ומה נשאר הערכה.", to: "/sources" },
  { name: "יצירות", role: "יצר", text: "כתבה, מאמר, מסה ויצירה. שלוש מכל סוג, וכולן נשענות על הלוח.", to: "/works" },
  { name: "הדפסה", role: "תוצר", text: "כל התוצרים של אשדוד בקובץ אחד להדפסה.", to: "/print" },
];

const levels = [
  { name: "עובדה", cls: "fact", text: "מודל הדונט: Kate Raworth, Doughnut Economics, 2017. דיוקן הדונט של אמסטרדם: DEAL, 2020." },
  { name: "פרשנות", cls: "read", text: `ערכי הערים. ${CAVEAT}` },
  { name: "השערה", cls: "guess", text: "תרחיש התקציב: מקדמי כיוון, לא אומדן אמפירי. הוא שואל שאלה, ולא חוזה תוצאה." },
];

const Open = () => {
  const rows = useMemo(
    () =>
      cities
        .map((city) => {
          const r = analyze(city.values, city.nameHe, city.measured.map((m) => m.dim));
          return { city, r, saved: r.totalGap - bestAllocation(city.values).gap };
        })
        .sort((a, b) => a.r.totalGap - b.r.totalGap),
    [],
  );
  const gapOf = (ring: string, v: number) => (ring === "social" ? shortfallOf(v) : overshootOf(v));
  const shared = [...socialDimensions, ...ecologicalDimensions].filter((d) => cities.every((c) => gapOf(d.ring, c.values[d.id] ?? 0) > 0));
  const sharedIds = new Set(shared.map((d) => d.id));
  const closest = rows[0];
  const farthest = rows[rows.length - 1];

  return (
    <div className="open">
      <TopBar />
      <main className="open-main">
        <section className="open-text">
          <p className="kicker">השאלה</p>
          <h1>
            האם העיר נותנת <b>מספיק</b> לכולם, <b>בלי</b> לחרוג מגבולות הכוכב?
          </h1>
          <p className="lead">
            <b>קייט רוורת'</b> (2017) ציירה את הכלכלה כדונט. <b>הטבעת הפנימית</b> היא רצפה חברתית: מזון, דיור, חינוך, קול. <b>הטבעת החיצונית</b> היא תקרה אקולוגית: אקלים, מים,
            אוויר. העיר הבריאה חיה <mark>בין שתי הטבעות</mark>.
          </p>

          <h2>איך קוראים את הלוח</h2>
          <ol>
            <li>
              <b>ירוק</b> הוא המרחב הבטוח. <b>אדום</b> הוא פער: חוסר שנמשך פנימה, או חריגה שנמשכת החוצה.
            </li>
            <li>
              <b>המספר במרכז</b> סופר את כל הנקודות שמחוץ לדונט. ככל שהוא קטן, העיר קרובה יותר.
            </li>
            <li>
              <b>תרחיש התקציב</b> מזיז 100 שקלים בין חמישה תחומים. כל שקל שזז הוא גם ויתור.
            </li>
            <li>
              <b>השוואה</b> מניחה עיר שנייה כקו מקווקו על אותו דונט.
            </li>
          </ol>

          <details className="fold">
            <summary>כל דף והתפקיד שלו</summary>
          <div className="page-cards">
            {pages.map((p) => (
              <Link key={p.name} to={p.to}>
                <b>
                  {p.name} <span>· {p.role}</span>
                </b>
                <p>{p.text}</p>
              </Link>
            ))}
          </div>
          </details>

          <details className="fold">
            <summary>מה ידוע, ועד כמה</summary>
          <ul className="levels">
            {levels.map((l) => (
              <li key={l.name}>
                <span className={`level level-${l.cls}`}>{l.name}</span> {l.text}
              </li>
            ))}
          </ul>
          </details>
        </section>

        <aside className="open-cities">
          <p className="kicker">חמש ערים, באותו קנה מידה</p>
          <h2 className="open-insight">
            <mark>
              {closest.city.nameHe} הכי קרובה לדונט, {farthest.city.nameHe} הכי רחוקה
            </mark>
          </h2>
          <div className="minis">
            {rows.map(({ city, r, saved }) => (
              <Link key={city.id} to={`/tool?city=${city.id}`} className="mini">
                <Donut values={city.values} mini title={`הדונט של ${city.nameHe}`} />
                <b>{city.nameHe}</b>
                <span>{r.headline.split(": ")[1] ?? r.headline}</span>
                <em>תקציב ממונף סוגר {saved} נק׳</em>
              </Link>
            ))}
          </div>
          <div className="matrix">
            <p className="kicker">כל הפערים, עיר מול עיר</p>
            <h3>
              <mark>
                {shared.length} פערים משותפים לכל חמש הערים: {shared.map((d) => d.nameHe).join(", ")}
              </mark>
            </h3>
            <div className="matrix-grid">
              <span />
              <span className="mx-group" style={{ gridColumn: "span 12" }}>
                חוסר מתחת לרצפה החברתית
              </span>
              <span />
              <span className="mx-group" style={{ gridColumn: "span 9" }}>
                חריגה מעל התקרה האקולוגית
              </span>
              {rows.map(({ city }) => (
                <Fragment key={city.id}>
                  <Link to={`/tool?city=${city.id}`} className="mx-city">
                    {city.nameHe}
                  </Link>
                  {[...socialDimensions, null, ...ecologicalDimensions].map((d, k) =>
                    d ? (
                      <span key={d.id} className={`mx-cell${sharedIds.has(d.id) ? " is-all" : ""}`} title={`${city.nameHe}, ${d.nameHe}: ${city.values[d.id]}`}>
                        <i style={{ height: `${(gapOf(d.ring, city.values[d.id] ?? 0) / 60) * 100}%` }} />
                      </span>
                    ) : (
                      <span key={k} />
                    ),
                  )}
                </Fragment>
              ))}
              <span />
              {[...socialDimensions, null, ...ecologicalDimensions].map((d, k) =>
                d ? (
                  <span key={d.id} className={`mx-head${sharedIds.has(d.id) ? " is-all" : ""}`}>
                    {d.nameHe}
                  </span>
                ) : (
                  <span key={k} />
                ),
              )}
            </div>
          </div>
          <p className="minis-note">
            המספר במרכז: נקודות מחוץ לדונט. <span className="level level-read">פרשנות</span> {CAVEAT}
          </p>
          <Link to="/tool?city=ashdod" className="btn btn-strong open-cta">
            לפתוח את הלוח על אשדוד
          </Link>
        </aside>
      </main>
    </div>
  );
};

export default Open;
