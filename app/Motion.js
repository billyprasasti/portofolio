"use client";
import { useEffect, useRef } from "react";

const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Adds the class "in" once the element scrolls into view. */
function useInViewOnce(ref, threshold = 0.15) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced() || typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
}

/* Heading whose text rises out of a mask. Same motion as the hero title. */
export function Rise({ as: Tag = "h2", className = "", delay = 0, children }) {
  const ref = useRef(null);
  useInViewOnce(ref, 0.3);
  return (
    <Tag ref={ref} className={`rise ${className}`} style={{ "--d": `${delay}ms` }}>
      <span>{children}</span>
    </Tag>
  );
}

/* Simple scroll reveal (used for the timeline entries). */
export function Reveal({ as: Tag = "div", className = "", delay = 0, children, ...rest }) {
  const ref = useRef(null);
  useInViewOnce(ref, 0.12);
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ "--d": `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

/* 3D tilt toward the pointer, with a light that follows the cursor. */
export function Tilt({ as: Tag = "div", max = 6, className = "", children, ...rest }) {
  const ref = useRef(null);
  const move = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - py) * max * 2).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * max * 2).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
  };
  const enter = (e) => {
    if (e.pointerType === "mouse") ref.current.classList.add("hot");
  };
  const leave = () => {
    const el = ref.current;
    el.classList.remove("hot");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  return (
    <Tag
      ref={ref}
      className={`tilt ${className}`}
      onPointerMove={move}
      onPointerEnter={enter}
      onPointerLeave={leave}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* Button/link that leans toward the cursor. */
export function Magnetic({ as: Tag = "a", strength = 0.28, className = "", children, ...rest }) {
  const ref = useRef(null);
  const move = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  };
  const leave = () => {
    ref.current.style.transform = "";
  };
  return (
    <Tag ref={ref} className={className} onPointerMove={move} onPointerLeave={leave} {...rest}>
      {children}
    </Tag>
  );
}

/* Hero wrapper: publishes pointer position (--mx, --my) and scroll (--sy) as CSS variables
   so the photo, outline name and tags can sit at different depths. */
export function HeroStage({ className = "", children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;

    const loop = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--mx", x.toFixed(3));
      el.style.setProperty("--my", y.toFixed(3));
      raf = Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onScroll = () => {
      el.style.setProperty("--sy", String(Math.min(window.scrollY, window.innerHeight)));
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}
