"use client";
import { useState } from "react";
import { jobs } from "./data";

export default function Experience() {
  const [open, setOpen] = useState(0);
  return (
    <>
      <ol className="xp">
        {jobs.map((j, i) => {
          const on = open === i;
          return (
            <li key={j.org + j.when} className={on ? "on" : ""}>
              <button className="xp-head" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}>
                <span className="xp-when">{j.when}</span>
                <span className="xp-main">
                  <span className="xp-role">{j.role}</span>
                  <span className="xp-org">{j.org}</span>
                </span>
                <span className="xp-sign" aria-hidden>{on ? "−" : "+"}</span>
              </button>
              <div className="xp-body" hidden={!on}>
                <p className="xp-sum">{j.summary}</p>
                <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
                <p className="tags">{j.stack.map((s) => <span key={s}>{s}</span>)}</p>
              </div>
            </li>
          );
        })}
      </ol>

    </>
  );
}
