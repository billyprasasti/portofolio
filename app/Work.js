"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { projects } from "./data";

const filters = [
  ["all", "All work"],
  ["infra", "Infrastructure"],
  ["dev", "Development"],
];

export default function Work() {
  const [f, setF] = useState("all");
  const [open, setOpen] = useState(null);
  const [all, setAll] = useState(false);
  const dlg = useRef(null);
  const matched = projects.filter((p) => f === "all" || p.featured || p.type === f);
  const LIMIT = 9;
  let shown = 0;
  const list = all ? matched : matched.filter((p) => p.featured || shown++ < LIMIT);
  const hidden = matched.length - list.length;

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <div className="filters" role="tablist" aria-label="Filter projects">
        {filters.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={f === k} className={f === k ? "on" : ""} onClick={() => { setF(k); setAll(false); }}>
            {l}
          </button>
        ))}
      </div>

      <div className="work-grid">
        {list.map((p) => (
          <button className={p.featured ? "card featured" : "card"} key={p.slug} onClick={() => setOpen(p)} aria-haspopup="dialog">
            <Cover p={p} n={projects.indexOf(p) + 1} />
            <span className="card-text">
              <span className="card-meta">{p.category} · {p.year}</span>
              <span className="card-title">{p.title}</span>
              <span className="card-sum">{p.summary}</span>
              {p.highlights && (
                <span className="hl">
                  {p.highlights.map(([k, v]) => (
                    <span key={k}><strong>{k}</strong>{v}</span>
                  ))}
                </span>
              )}
              <span className="card-more">{p.featured ? "Read the full case study" : "View project"} <span aria-hidden>→</span></span>
            </span>
          </button>
        ))}
      </div>

      {(hidden > 0 || (all && matched.filter((p) => !p.featured).length > LIMIT)) && (
        <div className="more-wrap">
          <button className="more-btn" onClick={() => setAll(!all)}>
            {all ? "Show fewer projects" : `Show all projects (${hidden} more)`}
          </button>
        </div>
      )}

      <dialog ref={dlg} className="sheet" onClose={() => setOpen(null)} onClick={(e) => e.target === dlg.current && setOpen(null)}>
        {open && (
          <article>
            <button className="close" onClick={() => setOpen(null)} aria-label="Close">×</button>
            <Cover p={open} n={projects.indexOf(open) + 1} />
            <div className="sheet-body">
              <p className="eyebrow">{open.category} · {open.org} · {open.year}</p>
              <h3>{open.title}</h3>
              <p className="sheet-lead">{open.summary}</p>
              <dl>
                <dt>Role</dt>
                <dd>{open.role}</dd>
                {open.points && (
                  <>
                    <dt>What I did</dt>
                    <dd>
                      <ul>{open.points.map((x) => <li key={x}>{x}</li>)}</ul>
                    </dd>
                  </>
                )}
                {open.groups?.map(([g, items]) => (
                  <Fragment key={g}>
                    <dt>{g}</dt>
                    <dd>
                      <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
                    </dd>
                  </Fragment>
                ))}
                <dt>Stack</dt>
                <dd className="tags">{open.stack.map((s) => <span key={s}>{s}</span>)}</dd>
              </dl>
              {open.link && (
                <a className="text-link" href={open.link} target="_blank" rel="noreferrer">Visit {open.org} →</a>
              )}
            </div>
          </article>
        )}
      </dialog>
    </>
  );
}

function Cover({ p, n }) {
  if (p.image) {
    return (
      <span className="cover">
        <img src={p.image} alt="" loading="lazy" />
      </span>
    );
  }
  return (
    <span className={`cover tone-${p.tone}`} aria-hidden>
      <span className="cover-n">{String(n).padStart(2, "0")}</span>
      <span className="cover-word">{p.cover}</span>
      <span className="cover-org">{p.org}</span>
    </span>
  );
}
