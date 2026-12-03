"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useScroll, type MotionValue } from "motion/react";

export const NAMES = ["MALO", "IWAN", "PAOLI"];
export const name = (i: number) => NAMES[((i % 3) + 3) % 3];
export const rand = (a: number, b: number) => a + Math.random() * (b - a);

// Le canvas ne lit pas les variables CSS : on résout la police d'affichage une fois.
let fam = "";
export const F = () => {
  if (!fam && typeof document !== "undefined") fam = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "sans-serif";
  return fam || "sans-serif";
};

/* ------------------------------------------------------------------ */
/* Sons synthétisés (Web Audio) : rien à télécharger, aucun droit.      */
/* ------------------------------------------------------------------ */

let ac: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

export function audio() {
  if (typeof window === "undefined") return null;
  if (!ac) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ac = new C();
    master = ac.createGain();
    master.gain.value = 0.55;
    const comp = ac.createDynamicsCompressor();
    master.connect(comp).connect(ac.destination);
  }
  if (ac.state === "suspended") ac.resume();
  return ac;
}
export const setMuted = (m: boolean) => {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.55;
};
const out = () => master!;

function noise(c: AudioContext, dur: number) {
  const b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource();
  s.buffer = b;
  return s;
}
function env(c: AudioContext, peak: number, a: number, r: number) {
  const g = c.createGain();
  const t = c.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + r);
  return g;
}

export const sfx = {
  boom(size = 1) {
    const c = audio();
    if (!c || muted) return;
    const n = noise(c, 2);
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(1800 * size, c.currentTime);
    f.frequency.exponentialRampToValueAtTime(60, c.currentTime + 1.4);
    n.connect(f).connect(env(c, 1.2 * size, 0.005, 1.6)).connect(out());
    n.start();
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(120, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(30, c.currentTime + 0.8);
    o.connect(env(c, 1.4 * size, 0.005, 0.9)).connect(out());
    o.start();
    o.stop(c.currentTime + 1);
  },
  laser(pitch = 1) {
    const c = audio();
    if (!c || muted) return;
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(2400 * pitch, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(120 * pitch, c.currentTime + 0.25);
    o.connect(env(c, 0.25, 0.005, 0.25)).connect(out());
    o.start();
    o.stop(c.currentTime + 0.3);
  },
  whoosh() {
    const c = audio();
    if (!c || muted) return;
    const n = noise(c, 1.2);
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 2;
    f.frequency.setValueAtTime(200, c.currentTime);
    f.frequency.exponentialRampToValueAtTime(5000, c.currentTime + 0.6);
    n.connect(f).connect(env(c, 0.6, 0.3, 0.6)).connect(out());
    n.start();
  },
  airhorn() {
    const c = audio();
    if (!c || muted) return;
    [0, 0.35, 0.7].forEach((d, k) => {
      [440, 554, 659].forEach((fq) => {
        const o = c.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = fq * (k === 2 ? 1.12 : 1);
        const g = c.createGain();
        const t = c.currentTime + d;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
        g.gain.setValueAtTime(0.12, t + (k === 2 ? 0.7 : 0.25));
        g.gain.exponentialRampToValueAtTime(0.0001, t + (k === 2 ? 0.9 : 0.32));
        o.connect(g).connect(out());
        o.start(t);
        o.stop(t + 1);
      });
    });
  },
  pop(pitch = 1) {
    const c = audio();
    if (!c || muted) return;
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(900 * pitch, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(200 * pitch, c.currentTime + 0.08);
    o.connect(env(c, 0.4, 0.002, 0.1)).connect(out());
    o.start();
    o.stop(c.currentTime + 0.15);
  },
  bling() {
    const c = audio();
    if (!c || muted) return;
    [1318, 1760, 2637].forEach((fq, i) => {
      const o = c.createOscillator();
      o.type = "sine";
      o.frequency.value = fq;
      const g = env(c, 0.18, 0.005 + i * 0.04, 0.6);
      o.connect(g).connect(out());
      o.start();
      o.stop(c.currentTime + 0.9);
    });
  },
  drop() {
    const c = audio();
    if (!c || muted) return;
    const o = c.createOscillator();
    o.type = "square";
    o.frequency.setValueAtTime(880, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(40, c.currentTime + 1.2);
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 900;
    o.connect(f).connect(env(c, 0.35, 0.01, 1.3)).connect(out());
    o.start();
    o.stop(c.currentTime + 1.4);
  },
  burp() {
    const c = audio();
    if (!c || muted) return;
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(110, c.currentTime);
    o.frequency.linearRampToValueAtTime(70, c.currentTime + 0.5);
    const lfo = c.createOscillator();
    lfo.frequency.value = 28;
    const lg = c.createGain();
    lg.gain.value = 25;
    lfo.connect(lg).connect(o.frequency);
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 600;
    o.connect(f).connect(env(c, 0.5, 0.03, 0.55)).connect(out());
    o.start();
    lfo.start();
    o.stop(c.currentTime + 0.7);
    lfo.stop(c.currentTime + 0.7);
  },
};

/* ------------------------------------------------------------------ */
/* Hooks                                                                */
/* ------------------------------------------------------------------ */

// Vrai quand l'élément est à l'écran. Déclenche onEnter à chaque entrée.
export function useActive(ref: RefObject<HTMLElement | null>, onEnter?: () => void, threshold = 0.35) {
  const [on, setOn] = useState(false);
  const cb = useRef(onEnter);
  useEffect(() => {
    cb.current = onEnter;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setOn(e.isIntersecting);
        if (e.isIntersecting) cb.current?.();
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return on;
}

export type Draw = (t: number, dt: number) => void;
export type Setup = (ctx: CanvasRenderingContext2D, size: { w: number; h: number }, canvas: HTMLCanvasElement) => Draw;

// Canvas 2D plein cadre, boucle uniquement quand visible.
export function useCanvas(active: boolean, setup: Setup) {
  const ref = useRef<HTMLCanvasElement>(null);
  const setupRef = useRef(setup);
  useEffect(() => {
    const c = ref.current;
    if (!c || !active) return;
    const ctx = c.getContext("2d")!;
    const size = { w: 0, h: 0 };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const b = c.getBoundingClientRect();
      size.w = b.width;
      size.h = b.height;
      c.width = b.width * dpr;
      c.height = b.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const draw = setupRef.current(ctx, size, c);
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      draw(t / 1000, dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [active]);
  return ref;
}

/* ------------------------------------------------------------------ */
/* Scène : une section haute avec un cadre collé à l'écran.             */
/* ------------------------------------------------------------------ */

export function Scene({
  children,
  height = 180,
  className = "",
  onEnter,
  render,
}: {
  children?: ReactNode;
  height?: number;
  className?: string;
  onEnter?: () => void;
  render?: (p: MotionValue<number>, active: boolean) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const active = useActive(ref, onEnter, 0.2);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section ref={ref} style={{ height: `${height}vh` }} className="relative">
      <div className={"sticky top-0 h-[100svh] w-full overflow-hidden " + className}>
        {render ? render(scrollYProgress, active) : children}
      </div>
    </section>
  );
}

export function Label({ i, className = "" }: { i: number; className?: string }) {
  return <div className={"pointer-events-none select-none font-serif uppercase " + className}>{name(i)}</div>;
}
