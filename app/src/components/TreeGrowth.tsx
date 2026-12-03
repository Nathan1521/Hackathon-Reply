"use client";

import { useEffect, useRef } from "react";

// Arbre qui pousse au défilement de toute la page (80 images HD de la branche
// codex/scroll-tree-hd, nettoyées : liseré saturé et halo gris retirés).
// Il fait partie de la page et défile avec elle. Il pousse pendant qu'il traverse
// l'écran : graine quand il apparaît en bas, arbre complet quand il arrive en haut.
const FRAME_COUNT = 80;
const FW = 940;
const FH = 825;
const frameUrl = (i: number) => `/tree-growth/${String(i).padStart(3, "0")}.webp`;

export default function TreeGrowth({ className = "", canvasClassName = "" }: { className?: string; canvasClassName?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = wrap.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx) return;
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
      ctx.clearRect(0, 0, FW, FH);
      ctx.drawImage(f, 0, 0, FW, FH);
      painted = nearest;
    };
    const load = (i: number) => {
      if (frames.has(i) || pending.has(i)) return;
      const img = new Image();
      pending.add(i);
      img.decoding = "async";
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
      if (!box.offsetParent) return; // version masquée (mobile / desktop) : rien à charger
      // 0 quand le haut de l'arbre entre par le bas de l'écran, 1 quand il atteint 20 % du haut
      const vh = window.innerHeight;
      const top = box.getBoundingClientRect().top;
      const g = reduce ? 1 : Math.min(1, Math.max(0, (vh - top) / (vh * 0.8)));
      target = Math.round(g * (FRAME_COUNT - 1));

      for (const i of frames.keys()) if (Math.abs(i - target) > 30) frames.delete(i);
      load(target);
      for (let o = 1; o <= 14; o++) {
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
  }, []);

  return (
    <div ref={wrap} aria-hidden className={"pointer-events-none " + className}>
      <canvas ref={ref} width={FW} height={FH} className={"block h-auto w-full " + canvasClassName} />
    </div>
  );
}
