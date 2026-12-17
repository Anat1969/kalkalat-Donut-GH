import { Link } from "react-router-dom";
import FocusRail from "@/components/FocusRail";
import { bestLink, conclusionsFor, theory, type Item } from "@/data/conclusions";
import { cityById } from "@/data/cities";
import { allDimensions } from "@/data/dimensions";
import { levelNames, sources } from "@/data/works";
import { analyze } from "@/lib/insight";

/** תוכן המסקנות: משותף לדף ולחבילת ההדפסה */
interface Props {
  cityId?: string;
  /** מצב אינטראקטיבי: מסילת מיקוד והתאוריה מקופלת. בהדפסה הכול פתוח */
  focus?: string;
  onFocus?: (id: string) => void;
}

const Conclusions = ({ cityId = "ashdod", focus = "all", onFocus }: Props) => {
  const city = cityById(cityId)!;
  const r = analyze(city.values, city.nameHe, city.measured.map((m) => m.dim));
  const all = conclusionsFor(cityId);
  const sections = focus === "all" ? all : all.filter((x) => x.id === focus);
  // המספור נקבע מראש לפי סדר ההופעה, כדי שהמספרים והרשימה בתחתית יתאימו
  const used: string[] = [];
  for (const i of [...theory, ...sections.flatMap((x) => [...x.concept, ...x.city])]) if (i.src && !used.includes(i.src)) used.push(i.src);
  const num = (id?: string) => (id ? used.indexOf(id) + 1 : 0);
  const ItemView = ({ i }: { i: Item }) => (
    <li>
      <span className={`level level-${i.level}`}>{levelNames[i.level]}</span>
      {i.t}
      {i.src && <sup title={sources[i.src]?.title}>{num(i.src)}</sup>}
    </li>
  );
  const body = (
    <>
      <details className="theory" open={!onFocus}>
        <summary>
          <span>התאוריה שעל פיה נבנה הכלי</span>
          <em>{theory.length} נקודות</em>
        </summary>
        <ol>
          {theory.map((i, k) => (
            <ItemView key={k} i={i} />
          ))}
        </ol>
      </details>
      <div className="c-grid">
        <p className="c-col-head c-col-concept">הקונספט</p>
        <p className="c-col-head c-col-city">{city.nameHe}</p>
        {sections.map((s) => (
          <div key={s.id} className={`c-row c-${s.id}`}>
            <h3>
              {s.title}
              <span>{s.ask}</span>
            </h3>
            <ol className="c-concept">
              {s.concept.map((i, k) => (
                <ItemView key={k} i={i} />
              ))}
            </ol>
            <ol className="c-city">
              {s.city.map((i, k) => (
                <ItemView key={k} i={i} />
              ))}
            </ol>
          </div>
        ))}
      </div>
    </>
  );
  return (
    <>
      <p className="kicker">מסקנות: קונספט ו{city.nameHe}</p>
      <h1 className="guide-line">
        <mark>{r.headline}</mark>
      </h1>
      <p className="sources-lead">
        {city.measured.length} מתוך {allDimensions.length} ממדים מדודים. כל משפט נושא רמת ידע: עובדה, פרשנות או השערה.
      </p>
      {onFocus && (
        <FocusRail
          label="מה להציג"
          value={focus}
          onChange={onFocus}
          options={[{ id: "all", label: "הכול" }, ...all.map((x) => ({ id: x.id, label: x.title }))]}
        />
      )}
      {body}
      <ol className="sources-list c-sources">
        {used.map((id) => (
          <li key={id}>{sources[id]?.url ? <a href={sources[id].url} target="_blank" rel="noreferrer">{sources[id].title}</a> : sources[id]?.title}</li>
        ))}
      </ol>
      <p className="c-link no-print">
        <Link to={bestLink(cityId)} className="btn">
          לראות בלוח את התקציב הממונף
        </Link>
      </p>
    </>
  );
};

export default Conclusions;
