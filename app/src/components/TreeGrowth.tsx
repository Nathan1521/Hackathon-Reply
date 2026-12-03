"use client";

import { useEffect, useRef } from "react";

const FRAME_COUNT = 80;
const frameUrl = (index: number) => `/tree-growth/${String(index).padStart(3, "0")}.webp`;

export default function TreeGrowth() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frames = new Map<number, HTMLImageElement>();
    const pending = new Set<number>();
    let target = 0;
    let painted = -1;
    let animation = 0;
    let disposed = false;

    function paint() {
      if (!canvas || !context) return;
      let nearest = -1;
      for (const index of frames.keys()) {
        if (nearest < 0 || Math.abs(index - target) < Math.abs(nearest - target)) nearest = index;
      }
      const frame = frames.get(nearest);
      if (!frame || nearest === painted) return;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(frame, 0, 0, canvas.width, canvas.height);
      painted = nearest;
    }

    function load(index: number) {
      if (frames.has(index) || pending.has(index)) return;
      const frame = new Image();
      pending.add(index);
      frame.onload = () => {
        if (disposed) return;
        pending.delete(index);
        if (Math.abs(index - target) <= 16) frames.set(index, frame);
        paint();
      };
      frame.onerror = () => pending.delete(index);
      frame.src = frameUrl(index);
    }

    function update() {
      animation = 0;
      const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollRange > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollRange)) : 0;
      target = motion.matches ? FRAME_COUNT - 1 : Math.round(progress * (FRAME_COUNT - 1));
      for (const index of frames.keys()) {
        if (Math.abs(index - target) > 16) frames.delete(index);
      }
      load(target);
      if (!motion.matches) {
        for (let offset = 1; offset <= 5; offset++) {
          if (target + offset < FRAME_COUNT) load(target + offset);
          if (target - offset >= 0) load(target - offset);
        }
      }
      paint();
    }

    function schedule() {
      if (!animation) animation = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      disposed = true;
      window.cancelAnimationFrame(animation);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      width={640}
      height={562}
      className="pointer-events-none fixed bottom-0 right-0 -z-10 h-auto w-[86vw] max-w-[52rem] opacity-[0.13] md:right-[2vw] md:w-[62vw] md:opacity-[0.23]"
    />
  );
}
