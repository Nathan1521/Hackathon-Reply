"use client";

import type { MotionValue } from "motion/react";
import { useCanvas, name, rand, sfx, NAMES, F } from "./core";

type P = { p: MotionValue<number>; active: boolean };
const HUES = [330, 190, 55, 280, 120, 20];
const full = "absolute inset-0 h-full w-full";

/* 2 · Explosion géante en boucle */
export function Explosion({ active }: P) {
  const ref = useCanvas(active, (ctx, s) => {
    type Pt = { x: number; y: number; vx: number; vy: number; life: number; hue: number; r: number; txt?: string };
    let pts: Pt[] = [];
    let ring = 0;
    let flash = 0;
    let shake = 0;
    let timer = 0;
    let n = 0;
    const blast = () => {
      const cx = s.w / 2 + rand(-s.w * 0.2, s.w * 0.2);
      const cy = s.h / 2 + rand(-s.h * 0.15, s.h * 0.15);
      for (let i = 0; i < 520; i++) {
        const a = rand(0, Math.PI * 2);
        const v = rand(2, 18) * (Math.random() < 0.15 ? 1.6 : 1);
        pts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue: rand(0, 60), r: rand(1, 4) });
      }
      for (let i = 0; i < 9; i++) {
        const a = rand(0, Math.PI * 2);
        pts.push({ x: cx, y: cy, vx: Math.cos(a) * rand(4, 10), vy: Math.sin(a) * rand(4, 10), life: 1.6, hue: HUES[i % 6], r: 0, txt: name(n + i) });
      }
      ring = 1;
      flash = 1;
      shake = 22;
      n++;
      sfx.boom(1);
    };
    return (_, dt) => {
      timer -= dt;
      if (timer <= 0) {
        blast();
        timer = 2.4;
      }
      ctx.save();
      ctx.fillStyle = "rgba(8,4,2,0.28)";
      ctx.fillRect(0, 0, s.w, s.h);
      if (shake > 0) {
        ctx.translate(rand(-shake, shake), rand(-shake, shake));
        shake *= 0.88;
      }
      ctx.globalCompositeOperation = "lighter";
      for (const q of pts) {
        q.x += q.vx;
        q.y += q.vy;
        q.vx *= 0.965;
        q.vy = q.vy * 0.965 + 0.12;
        q.life -= dt * 0.6;
        if (q.txt) {
          ctx.font = `700 ${Math.round(48 * q.life + 20)}px ${F()}`;
          ctx.fillStyle = `hsla(${q.hue},100%,65%,${Math.max(0, q.life)})`;
          ctx.textAlign = "center";
          ctx.fillText(q.txt, q.x, q.y);
        } else {
          ctx.fillStyle = `hsla(${q.hue},100%,${50 + q.life * 30}%,${Math.max(0, q.life)})`;
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.r * (0.5 + q.life), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      pts = pts.filter((q) => q.life > 0);
      if (ring > 0) {
        ctx.strokeStyle = `rgba(255,220,150,${ring})`;
        ctx.lineWidth = 6 * ring;
        ctx.beginPath();
        ctx.arc(s.w / 2, s.h / 2, (1 - ring) * Math.max(s.w, s.h), 0, Math.PI * 2);
        ctx.stroke();
        ring -= dt * 1.4;
      }
      ctx.restore();
      if (flash > 0) {
        ctx.fillStyle = `rgba(255,240,200,${flash * 0.7})`;
        ctx.fillRect(0, 0, s.w, s.h);
        flash -= dt * 4;
      }
    };
  });
  return <canvas ref={ref} className={full} />;
}

/* 5 · Spectacle laser */
export function Lasers({ active }: P) {
  const ref = useCanvas(active, (ctx, s) => {
    let fire = 0;
    let k = 0;
    const sources = () => [
      [0, s.h],
      [s.w, s.h],
      [s.w / 2, s.h],
      [0, 0],
      [s.w, 0],
    ];
    return (t, dt) => {
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(0, 0, s.w, s.h);
      ctx.globalCompositeOperation = "lighter";
      sources().forEach(([x, y], i) => {
        for (let b = 0; b < 6; b++) {
          const a = Math.sin(t * (0.7 + i * 0.13) + b * 0.5) * 1.1 + (y > 0 ? -Math.PI / 2 : Math.PI / 2);
          const hue = (t * 80 + i * 70 + b * 20) % 360;
          const L = Math.max(s.w, s.h) * 1.5;
          ctx.strokeStyle = `hsla(${hue},100%,60%,0.55)`;
          ctx.lineWidth = 3;
          ctx.shadowColor = `hsl(${hue},100%,60%)`;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
          ctx.stroke();
        }
      });
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "source-over";
      fire -= dt;
      if (fire <= 0) {
        sfx.laser(rand(0.6, 1.4));
        fire = 0.7;
        k++;
      }
      ctx.font = `800 ${Math.min(s.w / 5, 180)}px ${F()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 2;
      ctx.strokeStyle = `hsl(${(t * 120) % 360},100%,70%)`;
      ctx.strokeText(name(k), s.w / 2, s.h / 2);
    };
  });
  return <canvas ref={ref} className={full + " bg-black"} />;
}

/* 6 · Hyperespace, vitesse pilotée par le défilement */
export function Hyperspace({ p, active }: P) {
  const ref = useCanvas(active, (ctx, s) => {
    const stars = Array.from({ length: 900 }, () => ({ x: rand(-1, 1), y: rand(-1, 1), z: rand(0.05, 1), h: rand(180, 320) }));
    let zoomName = 0;
    return (t, dt) => {
      const speed = 0.2 + p.get() * 3.5;
      ctx.fillStyle = `rgba(0,0,10,${0.35 - Math.min(0.3, speed * 0.07)})`;
      ctx.fillRect(0, 0, s.w, s.h);
      const cx = s.w / 2, cy = s.h / 2;
      for (const st of stars) {
        const pz = st.z;
        st.z -= dt * speed;
        if (st.z <= 0.01) {
          st.x = rand(-1, 1);
          st.y = rand(-1, 1);
          st.z = 1;
          continue;
        }
        const k = s.w * 0.5;
        const x1 = cx + (st.x / pz) * k, y1 = cy + (st.y / pz) * k;
        const x2 = cx + (st.x / st.z) * k, y2 = cy + (st.y / st.z) * k;
        ctx.strokeStyle = `hsla(${st.h},100%,${70 + (1 - st.z) * 30}%,${1 - st.z})`;
        ctx.lineWidth = (1 - st.z) * 3;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      zoomName += dt * (0.4 + speed * 0.3);
      const z = zoomName % 1;
      ctx.font = `800 ${20 + z * z * 500}px ${F()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = `rgba(255,255,255,${Math.sin(z * Math.PI)})`;
      ctx.fillText(name(Math.floor(zoomName)), cx, cy);
      if (z < 0.02) sfx.whoosh();
    };
  });
  return <canvas ref={ref} className={full + " bg-[#00000a]"} />;
}

/* 8 · Pluie Matrix, en prénoms */
export function Matrix({ active }: P) {
  const ref = useCanvas(active, (ctx, s) => {
    const fs = 18;
    const glyphs = (NAMES.join("") + "01アイウエオカキクケコ").split("");
    let cols = Math.ceil(s.w / fs);
    const drops = Array.from({ length: cols }, () => rand(-40, 0));
    return () => {
      cols = Math.ceil(s.w / fs);
      ctx.fillStyle = "rgba(0,8,0,0.12)";
      ctx.fillRect(0, 0, s.w, s.h);
      ctx.font = `700 ${fs}px ui-monospace, monospace`;
      for (let i = 0; i < cols; i++) {
        const y = (drops[i] ?? 0) * fs;
        ctx.fillStyle = Math.random() < 0.04 ? "#eaffea" : "#2bff6a";
        ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], i * fs, y);
        if (y > s.h && Math.random() > 0.975) drops[i] = 0;
        drops[i] = (drops[i] ?? 0) + 1;
      }
    };
  });
  return (
    <>
      <canvas ref={ref} className={full + " bg-black"} />
      <div className="absolute inset-0 grid place-items-center">
        <div className="animate-pulse text-center font-mono text-[clamp(40px,10vw,140px)] font-bold leading-none text-[#b6ffc8] [text-shadow:0_0_30px_#2bff6a]">
          {NAMES.map((n) => (
            <div key={n}>{n}</div>
          ))}
        </div>
      </div>
    </>
  );
}

/* 12 · Feux d'artifice */
export function Fireworks({ active }: P) {
  const ref = useCanvas(active, (ctx, s) => {
    type R = { x: number; y: number; vy: number; ty: number; hue: number };
    type S = { x: number; y: number; vx: number; vy: number; life: number; hue: number };
    let rockets: R[] = [];
    let sparks: S[] = [];
    let words: { x: number; y: number; life: number; txt: string; hue: number }[] = [];
    let next = 0;
    let k = 0;
    return (_, dt) => {
      ctx.fillStyle = "rgba(2,0,12,0.2)";
      ctx.fillRect(0, 0, s.w, s.h);
      next -= dt;
      if (next <= 0) {
        rockets.push({ x: rand(s.w * 0.1, s.w * 0.9), y: s.h, vy: rand(-13, -9), ty: rand(s.h * 0.15, s.h * 0.45), hue: rand(0, 360) });
        next = rand(0.25, 0.6);
      }
      ctx.globalCompositeOperation = "lighter";
      rockets = rockets.filter((r) => {
        r.y += r.vy;
        ctx.fillStyle = `hsl(${r.hue},100%,75%)`;
        ctx.fillRect(r.x, r.y, 2, 8);
        if (r.y <= r.ty) {
          for (let i = 0; i < 140; i++) {
            const a = rand(0, Math.PI * 2), v = rand(1, 7);
            sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue: r.hue + rand(-20, 20) });
          }
          words.push({ x: r.x, y: r.y, life: 1, txt: name(k++), hue: r.hue });
          sfx.pop(rand(0.5, 1.2));
          if (Math.random() < 0.3) sfx.boom(0.35);
          return false;
        }
        return true;
      });
      sparks = sparks.filter((q) => {
        q.x += q.vx;
        q.y += q.vy;
        q.vy += 0.06;
        q.vx *= 0.98;
        q.life -= dt * 0.7;
        ctx.fillStyle = `hsla(${q.hue},100%,60%,${q.life})`;
        ctx.fillRect(q.x, q.y, 2.2, 2.2);
        return q.life > 0;
      });
      ctx.globalCompositeOperation = "source-over";
      words = words.filter((w) => {
        w.life -= dt * 0.6;
        ctx.font = `800 ${40 + (1 - w.life) * 40}px ${F()}`;
        ctx.textAlign = "center";
        ctx.fillStyle = `hsla(${w.hue},100%,80%,${w.life})`;
        ctx.fillText(w.txt, w.x, w.y);
        return w.life > 0;
      });
    };
  });
  return <canvas ref={ref} className={full + " bg-[#02000c]"} />;
}

/* 15 · Gravité : les lettres tombent, rebondissent, et on peut cliquer pour tout faire sauter */
export function Gravity({ active }: P) {
  const ref = useCanvas(active, (ctx, s, canvas) => {
    type L = { ch: string; x: number; y: number; vx: number; vy: number; r: number; va: number; a: number; hue: number };
    const letters: L[] = [];
    let spawn = 0;
    let k = 0;
    const kick = (mx: number, my: number) => {
      for (const l of letters) {
        const dx = l.x - mx, dy = l.y - my, d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 600 - d) / 20;
        l.vx += (dx / d) * f;
        l.vy += (dy / d) * f - 6;
        l.va += rand(-0.4, 0.4);
      }
      sfx.boom(0.5);
    };
    canvas.onpointerdown = (e) => {
      const b = canvas.getBoundingClientRect();
      kick(e.clientX - b.left, e.clientY - b.top);
    };
    return (_, dt) => {
      spawn -= dt;
      if (spawn <= 0 && letters.length < 160) {
        const word = name(k++);
        const x0 = rand(80, s.w - 80 * word.length);
        word.split("").forEach((ch, i) => letters.push({ ch, x: x0 + i * 56, y: -60 - i * 4, vx: rand(-1, 1), vy: 0, r: 26, va: rand(-0.05, 0.05), a: 0, hue: HUES[k % 6] }));
        spawn = 0.5;
        sfx.pop(0.7);
      }
      ctx.clearRect(0, 0, s.w, s.h);
      for (const l of letters) {
        l.vy += 0.5;
        l.x += l.vx;
        l.y += l.vy;
        l.a += l.va;
        if (l.y > s.h - l.r) {
          l.y = s.h - l.r;
          l.vy *= -0.45;
          l.vx *= 0.9;
          l.va *= 0.8;
        }
        if (l.x < l.r || l.x > s.w - l.r) {
          l.vx *= -0.8;
          l.x = Math.max(l.r, Math.min(s.w - l.r, l.x));
        }
      }
      // collisions simples entre lettres
      for (let i = 0; i < letters.length; i++)
        for (let j = i + 1; j < letters.length; j++) {
          const a = letters[i], b = letters[j];
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d > 0 && d < a.r + b.r) {
            const o = (a.r + b.r - d) / 2, nx = dx / d, ny = dy / d;
            a.x -= nx * o;
            a.y -= ny * o;
            b.x += nx * o;
            b.y += ny * o;
            const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rv < 0) {
              a.vx += rv * nx * 0.5;
              a.vy += rv * ny * 0.5;
              b.vx -= rv * nx * 0.5;
              b.vy -= rv * ny * 0.5;
            }
          }
        }
      for (const l of letters) {
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.a);
        ctx.fillStyle = `hsl(${l.hue},95%,62%)`;
        ctx.beginPath();
        ctx.roundRect(-l.r, -l.r, l.r * 2, l.r * 2, 10);
        ctx.fill();
        ctx.fillStyle = "#111";
        ctx.font = `800 30px ${F()}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(l.ch, 0, 2);
        ctx.restore();
      }
    };
  });
  return (
    <>
      <canvas ref={ref} className={full + " cursor-pointer bg-[#fff6e0]"} />
      <div className="pointer-events-none absolute left-1/2 top-10 -translate-x-1/2 font-serif text-[22px] text-black/60">clique</div>
    </>
  );
}

/* 17 · Lampe à lave (métaballes par flou + contraste) */
export function LavaLamp({ active }: P) {
  const ref = useCanvas(active, (ctx, s) => {
    const blobs = Array.from({ length: 14 }, (_, i) => ({ x: rand(0, 1), y: rand(0, 1), r: rand(40, 110), sx: rand(0.1, 0.35), sy: rand(0.1, 0.3), ph: rand(0, 6), hue: HUES[i % 6] }));
    return (t) => {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, s.w, s.h);
      for (const b of blobs) {
        const x = (0.5 + 0.42 * Math.sin(t * b.sx + b.ph)) * s.w;
        const y = (0.5 + 0.42 * Math.cos(t * b.sy + b.ph * 1.3)) * s.h;
        ctx.fillStyle = `hsl(${(b.hue + t * 20) % 360},100%,55%)`;
        ctx.beginPath();
        ctx.arc(x, y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#fff";
      ctx.font = `800 ${Math.min(s.w / 4.5, 200)}px ${F()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(name(Math.floor(t / 1.6)), s.w / 2 + Math.sin(t) * 40, s.h / 2);
    };
  });
  return <canvas ref={ref} className={full + " [filter:blur(14px)_contrast(22)_saturate(1.4)]"} />;
}

/* 18 · Le logo DVD qui touche (parfois) le coin */
export function DVD({ active }: P) {
  const ref = useCanvas(active, (ctx, s) => {
    const logos = NAMES.map((n, i) => ({ txt: n, x: rand(50, 300), y: rand(50, 300), vx: (i % 2 ? -1 : 1) * rand(3, 5), vy: rand(2.5, 4.5), hue: HUES[i] }));
    let flash = 0;
    return () => {
      ctx.fillStyle = `rgba(0,0,0,${flash > 0 ? 0.1 : 1})`;
      ctx.fillRect(0, 0, s.w, s.h);
      if (flash > 0) {
        flash -= 0.02;
        ctx.fillStyle = `hsla(${Math.random() * 360},100%,60%,${flash * 0.3})`;
        ctx.fillRect(0, 0, s.w, s.h);
      }
      ctx.font = `800 54px ${F()}`;
      ctx.textBaseline = "top";
      for (const l of logos) {
        const w = ctx.measureText(l.txt).width + 30, h = 70;
        l.x += l.vx;
        l.y += l.vy;
        let hx = false, hy = false;
        if (l.x <= 0 || l.x + w >= s.w) {
          l.vx *= -1;
          l.x = Math.max(0, Math.min(s.w - w, l.x));
          hx = true;
        }
        if (l.y <= 0 || l.y + h >= s.h) {
          l.vy *= -1;
          l.y = Math.max(0, Math.min(s.h - h, l.y));
          hy = true;
        }
        if (hx || hy) {
          l.hue = (l.hue + 67) % 360;
          sfx.pop(0.6);
        }
        if (hx && hy) {
          flash = 1;
          sfx.airhorn();
        }
        ctx.fillStyle = `hsl(${l.hue},100%,60%)`;
        ctx.beginPath();
        ctx.ellipse(l.x + w / 2, l.y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#000";
        ctx.fillText(l.txt, l.x + 15, l.y + 10);
      }
    };
  });
  return <canvas ref={ref} className={full} />;
}

/* 19 · Trou noir */
export function BlackHole({ p, active }: P) {
  const ref = useCanvas(active, (ctx, s) => {
    const parts = Array.from({ length: 1400 }, () => ({ r: rand(60, 900), a: rand(0, Math.PI * 2), h: rand(10, 60), z: rand(0.5, 1.5) }));
    const words = Array.from({ length: 9 }, (_, i) => ({ r: rand(300, 800), a: (i / 9) * Math.PI * 2, txt: name(i) }));
    return (_, dt) => {
      const pull = 0.4 + p.get() * 2.2;
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fillRect(0, 0, s.w, s.h);
      const cx = s.w / 2, cy = s.h / 2;
      ctx.globalCompositeOperation = "lighter";
      for (const q of parts) {
        q.a += (dt * 60 * pull) / Math.max(30, q.r);
        q.r -= dt * pull * (20 + 4000 / q.r);
        if (q.r < 40) q.r = rand(500, 900);
        const x = cx + Math.cos(q.a) * q.r, y = cy + Math.sin(q.a) * q.r * 0.38;
        ctx.fillStyle = `hsla(${q.h},100%,${50 + 3000 / q.r}%,0.7)`;
        ctx.fillRect(x, y, q.z * 2, q.z * 2);
      }
      ctx.globalCompositeOperation = "source-over";
      for (const w of words) {
        w.a += dt * pull * 0.5;
        w.r -= dt * pull * 60;
        if (w.r < 30) {
          w.r = rand(600, 900);
          sfx.drop();
        }
        const sc = Math.max(0.1, w.r / 600);
        ctx.save();
        ctx.translate(cx + Math.cos(w.a) * w.r, cy + Math.sin(w.a) * w.r * 0.38);
        ctx.rotate(w.a + Math.PI / 2);
        ctx.font = `800 ${Math.round(46 * sc + 6)}px ${F()}`;
        ctx.fillStyle = `rgba(255,230,200,${sc})`;
        ctx.textAlign = "center";
        ctx.fillText(w.txt, 0, 0);
        ctx.restore();
      }
      ctx.fillStyle = "#000";
      ctx.shadowColor = "#ff9a3c";
      ctx.shadowBlur = 60;
      ctx.beginPath();
      ctx.arc(cx, cy, 70, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    };
  });
  return <canvas ref={ref} className={full + " bg-black"} />;
}
