"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useMotionValue, useSpring, animate } from "motion/react";
import Lenis from "lenis";

/* Défilement fluide (landing uniquement : l'app garde le scroll natif). */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    let raf = 0;
    const tick = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}

/* Bouton aimanté : il glisse vers le curseur. */
export function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className={className ?? "inline-block"}
      onPointerMove={(e) => {
        const b = ref.current!.getBoundingClientRect();
        x.set((e.clientX - (b.left + b.width / 2)) * strength);
        y.set((e.clientY - (b.top + b.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

function highlightMarks(words: string[]) {
  const out: boolean[] = [];
  let on = false;
  for (const w of words) {
    if (w.startsWith("*")) on = true;
    out.push(on);
    if (w.endsWith("*")) on = false;
  }
  return out;
}

/* Titre qui apparaît mot par mot, avec flou. */
export function SplitReveal({ text, className, delay = 0, as = "h2" }: { text: string; className?: string; delay?: number; as?: "h1" | "h2" | "p" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const Tag = as;
  // *mot* = mis en valeur (vermillon)
  const words = text.split(" ");
  const marks = highlightMarks(words);
  return (
    <Tag className={className}>
      <span className="sr-only">{text.replace(/\*/g, "")}</span>
      <span ref={ref} aria-hidden>
        {words.map((w, i) => {
          const hl = marks[i];
          const clean = w.replace(/\*/g, "");
          return (
            <Fragment key={i}>
            <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <motion.span
                className={"inline-block " + (hl ? "text-accent" : "")}
                initial={{ y: "105%", opacity: 0, filter: "blur(8px)" }}
                animate={inView ? { y: 0, opacity: 1, filter: "blur(0px)" } : {}}
                transition={{ duration: 0.75, delay: delay + i * 0.045, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {clean}
              </motion.span>
            </span>
            {i < words.length - 1 && " "}
            </Fragment>
          );
        })}
      </span>
    </Tag>
  );
}

/* Apparition simple au défilement. */
export function Reveal({ children, delay = 0, className, y = 24 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* Texte qui se « décode » (caractères aléatoires) au survol et à l'apparition. */
const GLYPHS = "!<>-_\\/[]{}—=+*^?#01ABCDEFXYZ";
export function Scramble({ text, className }: { text: string; className?: string }) {
  const [out, setOut] = useState(text);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const run = () => {
    let f = 0;
    const total = 18;
    const id = setInterval(() => {
      f++;
      setOut(
        text
          .split("")
          .map((c, i) => (c === " " ? " " : i < (f / total) * text.length ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join("")
      );
      if (f >= total) clearInterval(id);
    }, 28);
  };
  useEffect(() => {
    if (inView) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  return (
    <span ref={ref} className={className} onPointerEnter={run}>
      {out}
    </span>
  );
}

/* Compteur qui monte quand il entre à l'écran. */
export function Counter({ to, prefix = "", suffix = "", className, decimals = 0 }: { to: number; prefix?: string; suffix?: string; className?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.6, ease: [0.2, 0.8, 0.2, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, to]);
  return (
    <span ref={ref} className={className}>
      {prefix}
      {new Intl.NumberFormat("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v)}
      {suffix}
    </span>
  );
}

/* Carte qui s'incline en 3D sous le curseur. */
export function Tilt({ children, className, max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 160, damping: 18 });
  const ry = useSpring(0, { stiffness: 160, damping: 18 });
  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const b = ref.current!.getBoundingClientRect();
        ry.set(((e.clientX - b.left) / b.width - 0.5) * max * 2);
        rx.set(-((e.clientY - b.top) / b.height - 0.5) * max * 2);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}
