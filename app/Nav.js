"use client";
import { useEffect, useState } from "react";

const links = [
  ["#work", "Portfolio"],
  ["#experience", "Experience"],
  ["#skills", "Skills"],
];

export default function Nav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={open ? "nav is-open" : "nav"}>
      <a href="#top" className="logo" onClick={close}>Billy Prasasti</a>
      <nav className="nav-links" aria-label="Main">
        {links.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
        <a href="#contact" className="nav-cta">Contact</a>
      </nav>
      <button
        className="menu-btn"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
      >
        <span /><span />
      </button>
      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        {links.map(([h, l]) => <a key={h} href={h} onClick={close}>{l}</a>)}
        <a href="#contact" onClick={close}>Contact</a>
      </div>
    </header>
  );
}
