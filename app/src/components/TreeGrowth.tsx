"use client";

import { useEffect, useRef, type RefObject } from "react";

// Arbre qui pousse au défilement (80 images, branche codex/scroll-tree).
// Repris et adapté : la progression suit une section précise de la page
// (« Comment ça marche ») et l'arbre est affiché en petit.
const FRAME_COUNT = 80;
const frameUrl = (i: number) => `/tree-growth/${String(i).padStart(3, "0")}.webp`;

export default function TreeGrowth({ track, className = "" }: { track: RefObject<HTMLElement | null>; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames = new Map<number, HTMLImageElement>();
    const pending = new Set<number>();
    let target = 0;
    let painted = -1;
    let raf = 0;
    let disposed = false;

    const paint = () => {
      let nearest = -1;
      for (const i of frames.keys()) if (nearest < 0 || Math.abs(i - target) < Math.abs(nearest - target)) nearest = i;
      const f = frames.get(nearest);
      if (!f || nearest === painted) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(f, 0, 0, canvas.width, canvas.height);
      painted = nearest;
    };
    const load = (i: number) => {
      if (frames.has(i) || pending.has(i)) return;
      const img = new Image();
      pending.add(i);
      img.onload = () => {
        if (disposed) return;
        pending.delete(i);
        frames.set(i, img);
        paint();
      };
      img.onerror = () => pending.delete(i);
      img.src = frameUrl(i);
    };
    const update = () => {
      raf = 0;
      const el = track.current;
      let p = 1;
      if (el && !reduce) {
        const b = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // 0 quand le haut de la section arrive au milieu de l'écran, 1 quand son bas y arrive
        p = Math.min(1, Math.max(0, (vh * 0.6 - b.top) / Math.max(1, b.height - vh * 0.3)));
      }
      target = Math.round(p * (FRAME_COUNT - 1));
      for (const i of frames.keys()) if (Math.abs(i - target) > 20) frames.delete(i);
      load(target);
      for (let o = 1; o <= 6; o++) {
        if (target + o < FRAME_COUNT) load(target + o);
        if (target - o >= 0) load(target - o);
      }
      paint();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [track]);

  return <canvas ref={ref} aria-hidden width={940} height={825} className={className} />;
}
