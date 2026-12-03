"use client";

import { useEffect, useRef } from "react";

/*
  Anneau qui suit la souris avec un peu de retard et grossit sur les éléments
  cliquables. Il pose aussi --mx / --my sur les cartes .spot (projecteur).
  Désactivé sur écran tactile.
*/
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const r = ring.current!;
    const d = dot.current!;
    let x = -100, y = -100, rx = -100, ry = -100, scale = 1, target = 1;
    let raf = 0;

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const el = e.target as Element | null;
      target = el?.closest("a, button, [role=button], input, textarea, select, label") ? 2.4 : 1;
      const spot = el?.closest<HTMLElement>(".spot");
      if (spot) {
        const b = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${x - b.left}px`);
        spot.style.setProperty("--my", `${y - b.top}px`);
      }
      r.style.opacity = "1";
      d.style.opacity = "1";
    };
    const leave = () => {
      r.style.opacity = "0";
      d.style.opacity = "0";
    };
    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      scale += (target - scale) * 0.15;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      d.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[70] h-7 w-7 rounded-full border border-white/70 opacity-0 mix-blend-difference transition-opacity duration-300"
      />
      <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[70] h-1.5 w-1.5 rounded-full bg-koi opacity-0" />
    </>
  );
}
