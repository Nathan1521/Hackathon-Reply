"use client";

import { useEffect, useRef, type MutableRefObject } from "react";

/*
  Étang de koï en canvas 2D, sans dépendance.
  - mode "free" : les koï errent, suivent la souris, fuient au clic.
  - mode "orbit" : ils tournent en boucle autour d'un anneau (section « La boucle »).
  Clic = onde + bulles. Bulles qui montent en continu. Pause hors écran.
*/

type Palette = { base: string; patches: string[]; fin: string; glow?: string };

const PALETTES: Palette[] = [
  { base: "#f4efe6", patches: ["#ff4f1f", "#ff4f1f"], fin: "rgba(244,239,230,0.55)" }, // kohaku
  { base: "#ff4f1f", patches: ["#0b0c10", "#ffd2b8"], fin: "rgba(255,79,31,0.5)" }, // hi utsuri
  { base: "#14151b", patches: ["#ff4f1f", "#f4efe6"], fin: "rgba(244,239,230,0.35)" }, // showa
  { base: "#ff8a1f", patches: ["#ffc46b"], fin: "rgba(255,160,60,0.5)" }, // ogon
  { base: "#36f0ff", patches: ["#0b0c10", "#c9fbff"], fin: "rgba(54,240,255,0.45)", glow: "#36f0ff" }, // néon
  { base: "#c6ff3d", patches: ["#ff3dcb"], fin: "rgba(198,255,61,0.45)", glow: "#c6ff3d" }, // néon
  { base: "#f4efe6", patches: ["#0b0c10", "#ff4f1f"], fin: "rgba(244,239,230,0.5)" }, // tancho
];

type Seg = { x: number; y: number };
type Koi = {
  segs: Seg[];
  a: number;
  v: number;
  base: number;
  len: number;
  w: number;
  phase: number;
  wander: number;
  pal: Palette;
  patches: { i: number; r: number; o: number; c: string }[];
  ring: number;
  flee: number;
};
type Ripple = { x: number; y: number; r: number; max: number; life: number; c: string };
type Bubble = { x: number; y: number; r: number; vy: number; ph: number; life: number };

const N_SEG = 16;

function rand(a: number, b: number) {
  return a + Math.random() * (b - a);
}
function angDiff(a: number, b: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function makeKoi(w: number, h: number, i: number, scale: number): Koi {
  const pal = PALETTES[i % PALETTES.length];
  const len = rand(90, 150) * scale;
  const x = rand(0.1, 0.9) * w;
  const y = rand(0.1, 0.9) * h;
  const a = rand(0, Math.PI * 2);
  const segLen = len / N_SEG;
  const segs = Array.from({ length: N_SEG }, (_, k) => ({ x: x - Math.cos(a) * segLen * k, y: y - Math.sin(a) * segLen * k }));
  const patches = Array.from({ length: Math.floor(rand(2, 5)) }, () => ({
    i: Math.floor(rand(1, N_SEG * 0.7)),
    r: rand(0.35, 0.75),
    o: rand(-0.5, 0.5),
    c: pal.patches[Math.floor(Math.random() * pal.patches.length)],
  }));
  const base = rand(0.9, 1.5) * scale;
  return { segs, a, v: base, base, len, w: len * 0.2, phase: rand(0, 10), wander: rand(0, 100), pal, patches, ring: rand(-0.18, 0.18), flee: 0 };
}

export default function KoiPond({
  count = 9,
  mode = "free",
  className = "",
  leadRef,
  interactive = true,
}: {
  count?: number;
  mode?: "free" | "orbit";
  className?: string;
  leadRef?: MutableRefObject<number>;
  interactive?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, scale = 1;
    let kois: Koi[] = [];
    const ripples: Ripple[] = [];
    const bubbles: Bubble[] = [];
    const ptr = { x: 0, y: 0, active: false, lx: 0, ly: 0 };
    const scare = { x: 0, y: 0, t: 0 };
    let raf = 0, visible = true, t = 0;

    const resize = () => {
      const b = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = b.width;
      H = b.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scale = W < 640 ? 0.7 : 1;
      const n = W < 640 ? Math.ceil(count * 0.6) : count;
      if (kois.length !== n) kois = Array.from({ length: n }, (_, i) => makeKoi(W, H, i, scale));
    };

    const burst = (x: number, y: number, strong = true) => {
      ripples.push({ x, y, r: 2, max: strong ? 160 : 60, life: 1, c: strong ? "255,79,31" : "54,240,255" });
      if (strong) ripples.push({ x, y, r: 0, max: 240, life: 1, c: "243,240,232" });
      const nb = strong ? 14 : 3;
      for (let i = 0; i < nb; i++) bubbles.push({ x: x + rand(-14, 14), y: y + rand(-8, 8), r: rand(1.5, strong ? 6 : 3), vy: rand(0.4, 1.6), ph: rand(0, 6), life: 1 });
    };

    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      ptr.x = e.clientX - b.left;
      ptr.y = e.clientY - b.top;
      ptr.active = ptr.x >= 0 && ptr.y >= 0 && ptr.x <= W && ptr.y <= H;
      const sp = Math.hypot(ptr.x - ptr.lx, ptr.y - ptr.ly);
      if (ptr.active && sp > 28) {
        ripples.push({ x: ptr.x, y: ptr.y, r: 1, max: 34 + Math.min(sp, 60), life: 0.7, c: "54,240,255" });
        ptr.lx = ptr.x;
        ptr.ly = ptr.y;
      }
    };
    const onDown = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      const x = e.clientX - b.left, y = e.clientY - b.top;
      if (x < 0 || y < 0 || x > W || y > H) return;
      if ((e.target as Element)?.closest("a, button, input, textarea")) return;
      burst(x, y);
      scare.x = x;
      scare.y = y;
      scare.t = 1;
    };
    const onLeave = () => (ptr.active = false);

    const step = () => {
      t += 1;
      const cx = W / 2, cy = H / 2;
      const R = Math.min(W, H) * 0.36;
      for (const k of kois) {
        const h = k.segs[0];
        k.wander += 0.012;
        let dx = Math.cos(k.a), dy = Math.sin(k.a);
        // errance douce
        const wa = Math.sin(k.wander * 1.7) * 0.6 + Math.sin(k.wander * 0.63) * 0.9;
        dx += Math.cos(k.a + wa) * 0.5;
        dy += Math.sin(k.a + wa) * 0.5;

        if (mode === "orbit") {
          const th = Math.atan2(h.y - cy, h.x - cx);
          const rr = R * (1 + k.ring);
          const tx = cx + Math.cos(th + 0.45) * rr, ty = cy + Math.sin(th + 0.45) * rr;
          const d = Math.hypot(tx - h.x, ty - h.y) || 1;
          dx += ((tx - h.x) / d) * 2.2;
          dy += ((ty - h.y) / d) * 2.2;
        } else {
          // bords : retour vers le centre
          const m = 80;
          if (h.x < m) dx += (m - h.x) / m * 2;
          if (h.x > W - m) dx -= (h.x - (W - m)) / m * 2;
          if (h.y < m) dy += (m - h.y) / m * 2;
          if (h.y > H - m) dy -= (h.y - (H - m)) / m * 2;
        }
        // la souris attire (curiosité), sans coller
        if (interactive && ptr.active) {
          const px = ptr.x - h.x, py = ptr.y - h.y, d = Math.hypot(px, py) || 1;
          if (d < 420 && d > 40) {
            const f = mode === "orbit" ? 0.5 : 1.1;
            dx += (px / d) * f;
            dy += (py / d) * f;
          }
        }
        // fuite après un clic
        if (scare.t > 0) {
          const px = h.x - scare.x, py = h.y - scare.y, d = Math.hypot(px, py) || 1;
          if (d < 260) {
            dx += (px / d) * 4 * scare.t;
            dy += (py / d) * 4 * scare.t;
            k.flee = Math.max(k.flee, scare.t);
          }
        }
        // séparation
        for (const o of kois) {
          if (o === k) continue;
          const px = h.x - o.segs[0].x, py = h.y - o.segs[0].y, d = Math.hypot(px, py);
          if (d < 50 && d > 0) {
            dx += (px / d) * 0.8;
            dy += (py / d) * 0.8;
          }
        }
        const want = Math.atan2(dy, dx);
        const maxTurn = 0.035 + k.flee * 0.08;
        k.a += Math.max(-maxTurn, Math.min(maxTurn, angDiff(k.a, want)));
        const target = k.base * (1 + k.flee * 3.2) * (mode === "orbit" ? 1.15 : 1);
        k.v += (target - k.v) * 0.05;
        k.flee *= 0.965;
        h.x += Math.cos(k.a) * k.v;
        h.y += Math.sin(k.a) * k.v;
        k.phase += 0.08 + k.v * 0.09;
        // corps : chaîne qui suit la tête
        const sl = k.len / N_SEG;
        for (let i = 1; i < N_SEG; i++) {
          const p = k.segs[i - 1], s = k.segs[i];
          const ax = s.x - p.x, ay = s.y - p.y, d = Math.hypot(ax, ay) || 1;
          s.x = p.x + (ax / d) * sl;
          s.y = p.y + (ay / d) * sl;
        }
        // bulle de temps en temps
        if (Math.random() < 0.004) bubbles.push({ x: h.x, y: h.y, r: rand(1.2, 3), vy: rand(0.3, 0.8), ph: rand(0, 6), life: 1 });
      }
      scare.t *= 0.94;
      if (scare.t < 0.02) scare.t = 0;
      if (leadRef && kois[0]) leadRef.current = Math.atan2(kois[0].segs[0].y - cy, kois[0].segs[0].x - cx);

      // bulles ambiantes
      if (Math.random() < 0.08) bubbles.push({ x: rand(0, W), y: H + 10, r: rand(1, 4), vy: rand(0.3, 1.1), ph: rand(0, 6), life: 1 });
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.y -= b.vy;
        b.ph += 0.05;
        b.x += Math.sin(b.ph) * 0.35;
        b.vy *= 1.002;
        if (b.y < -10) bubbles.splice(i, 1);
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.r += (r.max - r.r) * 0.045 + 0.4;
        r.life -= 0.012;
        if (r.life <= 0) ripples.splice(i, 1);
      }
    };

    const drawKoi = (k: Koi, shadow: boolean) => {
      const s = k.segs;
      const L: Seg[] = [], Rr: Seg[] = [];
      for (let i = 0; i < N_SEG; i++) {
        const a = s[Math.max(0, i - 1)], b = s[Math.min(N_SEG - 1, i + 1)];
        let tx = a.x - b.x, ty = a.y - b.y;
        const d = Math.hypot(tx, ty) || 1;
        tx /= d;
        ty /= d;
        const nx = -ty, ny = tx;
        const u = i / (N_SEG - 1);
        const prof = u < 0.22 ? 0.62 + (u / 0.22) * 0.38 : 1 - Math.pow((u - 0.22) / 0.78, 1.25) * 0.9;
        const wv = (k.w / 2) * prof;
        const und = Math.sin(k.phase - i * 0.42) * Math.pow(u, 1.4) * k.w * 0.45;
        const x = s[i].x + nx * und, y = s[i].y + ny * und;
        L.push({ x: x + nx * wv, y: y + ny * wv });
        Rr.push({ x: x - nx * wv, y: y - ny * wv });
      }
      const off = shadow ? 9 * scale : 0;
      const path = new Path2D();
      // tête arrondie
      const hx = s[0].x + Math.cos(k.a) * k.w * 0.28, hy = s[0].y + Math.sin(k.a) * k.w * 0.28;
      path.moveTo(Rr[0].x + off, Rr[0].y + off * 1.2);
      path.quadraticCurveTo(hx + off, hy + off * 1.2, L[0].x + off, L[0].y + off * 1.2);
      for (let i = 1; i < N_SEG; i++) {
        const mx = (L[i - 1].x + L[i].x) / 2, my = (L[i - 1].y + L[i].y) / 2;
        path.quadraticCurveTo(L[i - 1].x + off, L[i - 1].y + off * 1.2, mx + off, my + off * 1.2);
      }
      path.lineTo(L[N_SEG - 1].x + off, L[N_SEG - 1].y + off * 1.2);
      path.lineTo(Rr[N_SEG - 1].x + off, Rr[N_SEG - 1].y + off * 1.2);
      for (let i = N_SEG - 1; i > 0; i--) {
        const mx = (Rr[i - 1].x + Rr[i].x) / 2, my = (Rr[i - 1].y + Rr[i].y) / 2;
        path.quadraticCurveTo(Rr[i].x + off, Rr[i].y + off * 1.2, mx + off, my + off * 1.2);
      }
      path.closePath();

      // nageoire caudale : part du bout de la ligne médiane ondulée
      const tl2 = L[N_SEG - 1], tr2 = Rr[N_SEG - 1], tl3 = L[N_SEG - 3], tr3 = Rr[N_SEG - 3];
      const tx0 = (tl2.x + tr2.x) / 2, ty0 = (tl2.y + tr2.y) / 2;
      const ta = Math.atan2(ty0 - (tl3.y + tr3.y) / 2, tx0 - (tl3.x + tr3.x) / 2) + Math.sin(k.phase - N_SEG * 0.42 - 0.6) * 0.35;
      const tl = k.w * 1.25;
      const P = (ang: number, r: number) => [tx0 + Math.cos(ta + ang) * r + off, ty0 + Math.sin(ta + ang) * r + off * 1.2] as const;
      const fin = new Path2D();
      fin.moveTo(...P(-Math.PI, k.w * 0.25));
      fin.bezierCurveTo(...P(0.9, tl * 0.35), ...P(0.75, tl * 0.9), ...P(0.62, tl));
      fin.quadraticCurveTo(...P(0.3, tl * 0.62), ...P(0, tl * 0.58));
      fin.quadraticCurveTo(...P(-0.3, tl * 0.62), ...P(-0.62, tl));
      fin.bezierCurveTo(...P(-0.75, tl * 0.9), ...P(-0.9, tl * 0.35), ...P(-Math.PI, k.w * 0.25));
      const p3 = s[3], pa = Math.atan2(s[2].y - s[4].y, s[2].x - s[4].x);
      const flap = Math.sin(k.phase * 0.5) * 0.35;
      const pecs = new Path2D();
      for (const side of [1, -1]) {
        const ang = pa + side * (2.2 + flap);
        const bx = p3.x + Math.cos(pa + side * Math.PI / 2) * k.w * 0.4 + off, by = p3.y + Math.sin(pa + side * Math.PI / 2) * k.w * 0.4 + off * 1.2;
        pecs.ellipse(bx + Math.cos(ang) * k.w * 0.35, by + Math.sin(ang) * k.w * 0.35, k.w * 0.48, k.w * 0.2, ang, 0, Math.PI * 2);
      }

      if (shadow) {
        ctx.fillStyle = "rgba(0,0,0,0.38)";
        ctx.fill(path);
        return;
      }
      if (k.pal.glow) {
        ctx.shadowColor = k.pal.glow;
        ctx.shadowBlur = 22;
      }
      ctx.fillStyle = k.pal.fin;
      ctx.fill(fin);
      ctx.fill(pecs);
      ctx.fillStyle = k.pal.base;
      ctx.fill(path);
      ctx.shadowBlur = 0;
      ctx.save();
      ctx.clip(path);
      for (const p of k.patches) {
        const sg = s[p.i], nx = s[Math.max(0, p.i - 1)], d = Math.atan2(nx.y - sg.y, nx.x - sg.x) + Math.PI / 2;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.ellipse(sg.x + Math.cos(d) * p.o * k.w * 0.5, sg.y + Math.sin(d) * p.o * k.w * 0.5, k.w * p.r, k.w * p.r * 0.8, d, 0, Math.PI * 2);
        ctx.fill();
      }
      // reflet dorsal
      const g = ctx.createLinearGradient(L[4].x, L[4].y, Rr[4].x, Rr[4].y);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.5, "rgba(255,255,255,0.22)");
      g.addColorStop(1, "rgba(0,0,0,0.25)");
      ctx.fillStyle = g;
      ctx.fill(path);
      ctx.restore();
      // yeux
      ctx.fillStyle = "#06070b";
      const e = s[1], ea = k.a;
      for (const side of [1, -1]) {
        ctx.beginPath();
        ctx.arc(e.x + Math.cos(ea + side * 1.25) * k.w * 0.32, e.y + Math.sin(ea + side * 1.25) * k.w * 0.32, Math.max(1, k.w * 0.07), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      // lumière qui ondule au fond de l'eau
      for (let i = 0; i < 3; i++) {
        const x = W * (0.3 + 0.4 * Math.sin(t * 0.0021 + i * 2.1));
        const y = H * (0.35 + 0.3 * Math.cos(t * 0.0017 + i * 1.3));
        const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(W, H) * 0.45);
        const c = i === 0 ? "54,240,255" : i === 1 ? "255,61,203" : "91,140,255";
        g.addColorStop(0, `rgba(${c},0.07)`);
        g.addColorStop(1, `rgba(${c},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      if (mode === "orbit") {
        const R = Math.min(W, H) * 0.36;
        ctx.strokeStyle = "rgba(243,240,232,0.08)";
        ctx.setLineDash([2, 8]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      for (const k of kois) drawKoi(k, true);
      for (const r of ripples) {
        ctx.strokeStyle = `rgba(${r.c},${Math.max(0, r.life) * 0.55})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r, r.r * 0.82, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const k of kois) drawKoi(k, false);
      for (const b of bubbles) {
        ctx.strokeStyle = "rgba(200,245,255,0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      if (visible) {
        step();
        draw();
      }
      raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    if (interactive) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown);
      document.addEventListener("pointerleave", onLeave);
    }
    if (reduce) {
      for (let i = 0; i < 60; i++) step();
      draw();
    } else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [count, mode, interactive, leadRef]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
