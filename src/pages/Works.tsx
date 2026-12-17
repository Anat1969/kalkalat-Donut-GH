import { Link, useSearchParams } from "react-router-dom";
import TopBar from "@/components/TopBar";
import { levelNames, sources, workById, workTypes, works, type Block, type Level } from "@/data/works";

export const LevelTag = ({ level }: { level: Level }) => <span className={`level level-${level}`}>{levelNames[level]}</span>;

export const BlockView = ({ b, srcIndex }: { b: Block; srcIndex: (id: string) => number }) => {
  if (b.h) return <h3>{b.h}</h3>;
  if (b.verse)
    return (
      <div className="verse">
        <b>{b.verse[0]}</b>
        {b.verse.slice(1).map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>
    );
  if (b.mark)
    return (
      <p className="work-insight">
        <mark>{b.t}</mark>
      </p>
    );
  return (
    <p className={b.level === "dream" ? "is-dream" : undefined}>
      {b.level && <LevelTag level={b.level} />}
      {b.t}
      {b.src && <sup title={sources[b.src]?.title}>{srcIndex(b.src)}</sup>}
    </p>
  );
};

const Works = () => {
  const [params, setParams] = useSearchParams();
  const work = workById(params.get("id")) ?? works[0];
  const type = workTypes.find((t) => t.id === work.type)!;
  const parent = workById(work.derivedFrom);
  const children = works.filter((w) => w.derivedFrom === work.id);
  const srcIndex = (id: string) => work.sources.indexOf(id) + 1;

  return (
    <div className="works">
      <TopBar />
      <main className="works-main">
        <nav className="works-index" aria-label="כל היצירות">
          <p className="kicker">ארבעה תוצרים, ארבעה מנגנוני חשיבה</p>
          {workTypes.map((t) => (
            <section key={t.id} className={t.id === work.type ? "is-on" : undefined}>
              <h2>
                {t.name} <span>{t.verb} · {t.engine}</span>
              </h2>
              <ul>
                {works
                  .filter((w) => w.type === t.id)
                  .map((w) => (
                    <li key={w.id}>
                      <button type="button" className={w.id === work.id ? "is-on" : undefined} onClick={() => setParams({ id: w.id })}>
                        {w.title}
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
          <ul className="levels-key">
            {(Object.keys(levelNames) as Level[]).map((l) => (
              <li key={l}>
                <LevelTag level={l} />
              </li>
            ))}
          </ul>
        </nav>

        <article className={`work work-${work.type}`} key={work.id}>
          <header>
            <p className="kicker">
              {type.name} · {type.engine}
            </p>
            <h1>{work.title}</h1>
            <p className="work-lead">{work.lead}</p>
            {work.certainty && (
              <p className="certainty">
                <span className="certainty-scale" data-level={work.certainty.label}>
                  <i />
                  <i />
                  <i />
                </span>
                <b>מד ודאות: {work.certainty.label}.</b> {work.certainty.note}
              </p>
            )}
          </header>
          <div className="work-body">
            {work.blocks.map((b, i) => (
              <BlockView key={i} b={b} srcIndex={srcIndex} />
            ))}
          </div>
          <footer>
            <div className="work-links">
              {parent && (
                <button type="button" className="btn" onClick={() => setParams({ id: parent.id })}>
                  התפתח מתוך: {parent.title}
                </button>
              )}
              {children.map((c) => (
                <button key={c.id} type="button" className="btn" onClick={() => setParams({ id: c.id })}>
                  ממשיך אל: {c.title}
                </button>
              ))}
              <Link to="/tool?city=ashdod" className="btn btn-strong">
                לבדוק בלוח
              </Link>
              <Link to="/insights" className="btn">
                למסקנות
              </Link>
            </div>
            <ol className="work-sources">
              {work.sources.map((id) => {
                const s = sources[id];
                return (
                  <li key={id}>
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.title}
                      </a>
                    ) : (
                      s.title
                    )}
                  </li>
                );
              })}
            </ol>
          </footer>
        </article>
      </main>
    </div>
  );
};

export default Works;
