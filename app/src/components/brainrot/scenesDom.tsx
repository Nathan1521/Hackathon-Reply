"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { NAMES, name, sfx, rand } from "./core";

type P = { p: MotionValue<number>; active: boolean };

/* 1 · Intro glitch */
export function Intro({ active }: P) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setI((x) => x + 1), 380);
    return () => clearInterval(id);
  }, [active]);
  return (
    <div className="grid h-full place-items-center bg-[repeating-linear-gradient(0deg,#000_0_2px,#0a0a0a_2px_4px)]">
      <div className="relative text-center">
        {[
          ["#ff004c", -6, 3],
          ["#00f0ff", 6, -3],
          ["#ffffff", 0, 0],
        ].map(([c, x, y], k) => (
          <div
            key={k}
            className="font-serif text-[clamp(64px,17vw,260px)] leading-none"
            style={{ color: c as string, position: k < 2 ? "absolute" : "relative", inset: 0, transform: `translate(${(x as number) * ((i % 3) - 1)}px, ${y}px)`, mixBlendMode: k < 2 ? "screen" : "normal", clipPath: k < 2 ? `inset(${(i * 37) % 70}% 0 ${(i * 53) % 25}% 0)` : undefined }}
          >
            {name(i)}
          </div>
        ))}
        <div className="mt-10 animate-bounce font-mono text-[14px] tracking-[0.4em] text-white/60">↓ SCROLL ↓</div>
      </div>
    </div>
  );
}

/* 3 · Le texte passe de la 2D à la 3D */
export function Text3D({ p }: P) {
  const rx = useTransform(p, [0, 0.5, 1], [0, 55, 20]);
  const ry = useTransform(p, [0, 0.5, 1], [0, -35, 380]);
  const depth = useTransform(p, [0, 0.35], [0, 1]);
  const layers = 28;
  return (
    <div className="grid h-full place-items-center bg-[radial-gradient(circle,#1a0533,#000)] [perspective:1100px]">
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="relative">
        {Array.from({ length: layers }, (_, k) => (
          <Layer key={k} k={k} n={layers} depth={depth} />
        ))}
      </motion.div>
    </div>
  );
}
function Layer({ k, n, depth }: { k: number; n: number; depth: MotionValue<number> }) {
  const z = useTransform(depth, (d) => -k * 4 * d);
  const last = k === 0;
  return (
    <motion.div
      style={{ z, color: last ? "#fff" : `hsl(${280 + k * 3},90%,${55 - k}%)`, position: k ? "absolute" : "relative", inset: 0 }}
      className="text-center font-serif text-[clamp(48px,11vw,170px)] leading-[0.9]"
      aria-hidden={k > 0}
    >
      {NAMES.map((nm) => (
        <div key={nm}>{nm}</div>
      ))}
      {k === n - 1 && null}
    </motion.div>
  );
}

/* 7 · La girafe, dont le cou suit le défilement */
export function Giraffe({ p }: P) {
  const neck = useTransform(p, [0, 1], [40, 320]);
  const x = useTransform(p, [0, 1], ["-10vw", "60vw"]);
  const [said, setSaid] = useState(0);
  useMotionValueEvent(p, "change", (v) => {
    const k = Math.floor(v * 6);
    if (k !== said) {
      setSaid(k);
      sfx.pop(0.5 + k * 0.15);
    }
  });
  return (
    <div className="relative h-full overflow-hidden bg-gradient-to-b from-[#7fd3ff] to-[#ffe9a8]">
      <div className="absolute inset-x-0 bottom-0 h-[16%] bg-[#6fbf4a]" />
      <motion.div style={{ x }} className="absolute bottom-[12%] left-0">
        <div className="relative w-[220px]">
          {/* tête + cou */}
          <motion.div style={{ height: neck }} className="absolute bottom-[150px] left-[150px] w-[46px] origin-bottom -rotate-6 rounded-t-[20px] bg-[#f4b23e] [background-image:radial-gradient(#a8621c_28%,transparent_30%)] [background-size:34px_34px]">
            <div className="absolute -left-[26px] -top-[60px] h-[70px] w-[96px] rounded-[40px_50px_30px_30px] bg-[#f4b23e]">
              <div className="absolute left-[26px] top-[20px] h-3 w-3 rounded-full bg-black" />
              <div className="absolute -top-[26px] left-[30px] h-[30px] w-2 bg-[#a8621c]" />
              <div className="absolute -top-[26px] left-[52px] h-[30px] w-2 bg-[#a8621c]" />
            </div>
            <div className="absolute -left-[150px] top-[40px] whitespace-nowrap rounded-full bg-white px-4 py-2 font-serif text-[22px] text-black shadow-xl">{name(said)} !</div>
          </motion.div>
          {/* corps */}
          <div className="relative h-[130px] w-[220px] rounded-[60px] bg-[#f4b23e] [background-image:radial-gradient(#a8621c_28%,transparent_30%)] [background-size:40px_40px]">
            {[18, 58, 140, 180].map((l, i) => (
              <div key={i} className="absolute top-[110px] h-[90px] w-[20px] origin-top animate-[wiggle_0.6s_ease-in-out_infinite_alternate] rounded-b-md bg-[#e9a42f]" style={{ left: l, animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      </motion.div>
      <div className="absolute right-6 top-6 font-serif text-[clamp(28px,5vw,64px)] text-black/80">le cou de {name(said + 1)}</div>
    </div>
  );
}

/* 9 · Canons à confettis */
export function Confetti({ active }: P) {
  useEffect(() => {
    if (!active) return;
    const fire = () => {
      const o = { particleCount: 140, spread: 70, startVelocity: 65, ticks: 260, scalar: 1.2 };
      confetti({ ...o, angle: 60, origin: { x: 0, y: 0.9 } });
      confetti({ ...o, angle: 120, origin: { x: 1, y: 0.9 } });
      confetti({ particleCount: 60, spread: 360, startVelocity: 35, origin: { x: rand(0.3, 0.7), y: rand(0.2, 0.5) }, shapes: ["star"], colors: ["#ffe14d", "#ff3dcb", "#36f0ff"] });
      sfx.pop(1.3);
      sfx.bling();
    };
    fire();
    const id = setInterval(fire, 1700);
    return () => {
      clearInterval(id);
      confetti.reset();
    };
  }, [active]);
  return (
    <div className="grid h-full place-items-center bg-[conic-gradient(from_0deg,#ff3dcb,#ffe14d,#36f0ff,#7cff6b,#ff3dcb)] [background-size:200%_200%]">
      <div className="flex flex-wrap justify-center gap-x-8 text-center font-serif text-[clamp(56px,13vw,200px)] leading-[0.9] text-white [text-shadow:0_8px_0_#000]">
        {NAMES.map((n, i) => (
          <motion.span key={n} className="inline-block" animate={active ? { y: [0, -40, 0], rotate: [0, i % 2 ? 8 : -8, 0] } : {}} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }}>
            {n}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

/* 10 · Le fût de bière en 3D (CSS), qui roule et remplit la pinte */
export function BeerKeg({ p }: P) {
  const ry = useTransform(p, [0, 1], [0, 720]);
  const fill = useTransform(p, [0.15, 0.85], ["0%", "100%"]);
  const [full, setFull] = useState(false);
  useMotionValueEvent(p, "change", (v) => {
    if (v > 0.85 && !full) {
      setFull(true);
      sfx.burp();
    }
    if (v < 0.6 && full) setFull(false);
  });
  const staves = 24;
  return (
    <div className="flex h-full items-center justify-center gap-[8vw] bg-[radial-gradient(circle_at_30%_40%,#3b2410,#0d0703)] [perspective:900px]">
      <motion.div style={{ rotateY: ry, rotateX: -12, transformStyle: "preserve-3d" }} className="relative h-[300px] w-[200px]">
        {Array.from({ length: staves }, (_, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-0 h-full w-[28px] -ml-[14px] border-x border-black/20"
            style={{
              transform: `rotateY(${(i * 360) / staves}deg) translateZ(104px)`,
              background: `linear-gradient(90deg, hsl(28,55%,${28 + (i % 3) * 4}%), hsl(28,60%,${36 + (i % 2) * 4}%))`,
              backfaceVisibility: "hidden",
            }}
          >
            {[14, 50, 86].map((t) => (
              <div key={t} className="absolute inset-x-0 h-[12px] bg-gradient-to-b from-[#9aa3ad] to-[#4a525b]" style={{ top: `${t}%` }} />
            ))}
            {i === 0 && <div className="absolute inset-x-[-40px] top-[38%] rotate-90 text-center font-serif text-[18px] text-[#ffd27a]">{name(1)}</div>}
          </div>
        ))}
        <div className="absolute left-1/2 top-0 h-[208px] w-[208px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2a1a0c]" style={{ transform: "translateX(-50%) rotateX(90deg) translateZ(104px)" }} />
      </motion.div>
      <div className="flex flex-col items-center">
        <div className="relative">
          <div className="absolute -top-[46px] left-[30px] h-[46px] w-3 rounded-b bg-[#d9a12a] opacity-80" />
          <div className="relative h-[260px] w-[160px] overflow-hidden rounded-b-[24px] border-4 border-white/70 bg-white/10 backdrop-blur">
            <motion.div style={{ height: fill }} className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#c97a0a] to-[#f2b632]">
              <div className="absolute -top-6 inset-x-0 h-8 rounded-[50%] bg-[#fff8e6]" />
              {Array.from({ length: 18 }, (_, i) => (
                <span key={i} className="absolute bottom-0 h-2 w-2 animate-[bubble_2.2s_linear_infinite] rounded-full bg-white/60" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.31) % 2.2}s` }} />
              ))}
            </motion.div>
          </div>
          <div className="absolute -right-[46px] top-[50px] h-[120px] w-[50px] rounded-r-[30px] border-[10px] border-l-0 border-white/70" />
        </div>
        <div className="mt-6 text-center font-serif text-[clamp(24px,3vw,40px)] text-[#ffd27a]">{full ? `SANTÉ ${name(2)} !` : `${name(0)} SERT`}</div>
      </div>
    </div>
  );
}

/* 14 · Spirale infinie */
export function Spiral({ p }: P) {
  const rot = useTransform(p, [0, 1], [0, 900]);
  const scale = useTransform(p, [0, 1], [0.6, 3.2]);
  const items = 60;
  return (
    <div className="grid h-full place-items-center overflow-hidden bg-[#fffb00]">
      <motion.div style={{ rotate: rot, scale }} className="relative h-0 w-0">
        {Array.from({ length: items }, (_, i) => {
          const a = i * 0.45;
          const r = 14 + i * 9;
          return (
            <div key={i} className="absolute whitespace-nowrap font-serif uppercase" style={{ transform: `rotate(${a}rad) translateX(${r}px) rotate(90deg)`, fontSize: 10 + i * 1.4, color: i % 2 ? "#000" : "#ff0080", left: 0, top: 0 }}>
              {name(i)}
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

/* 16 · Mur de tuiles qui se retournent en vague */
export function FlipGrid({ p }: P) {
  const cols = 12, rows = 7;
  const [v, setV] = useState(0);
  const lastWave = useRef(0);
  useMotionValueEvent(p, "change", (x) => {
    setV(x);
    const w = Math.floor(x * 4);
    if (w !== lastWave.current) {
      lastWave.current = w;
      sfx.whoosh();
    }
  });
  return (
    <div className="grid h-full place-items-center bg-black p-4 [perspective:1200px]">
      <div className="grid h-full w-full gap-1.5" style={{ gridTemplateColumns: `repeat(${cols},1fr)`, gridTemplateRows: `repeat(${rows},1fr)` }}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const d = Math.hypot(c - cols / 2, r - rows / 2) / 8;
          const flipped = Math.sin((v * 3 - d) * Math.PI) > 0;
          return (
            <div key={i} className="relative transition-transform duration-500 [transform-style:preserve-3d]" style={{ transform: `rotateY(${flipped ? 180 : 0}deg)` }}>
              <div className="absolute inset-0 grid place-items-center rounded-md text-[10px] [backface-visibility:hidden]" style={{ background: `hsl(${(c * 25 + r * 40) % 360},90%,55%)` }} />
              <div className="absolute inset-0 grid place-items-center rounded-md bg-white font-serif text-[clamp(8px,1.2vw,16px)] text-black [backface-visibility:hidden] [transform:rotateY(180deg)]">{name(i)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 20 · Final */
export function Finale({ active }: P) {
  const [boom, setBoom] = useState(false);
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => {
      setBoom(true);
      sfx.boom(1.4);
      sfx.airhorn();
      const end = Date.now() + 2500;
      const f = () => {
        confetti({ particleCount: 12, spread: 120, startVelocity: 55, origin: { x: Math.random(), y: Math.random() * 0.4 } });
        if (Date.now() < end) requestAnimationFrame(f);
      };
      f();
    }, 300);
    return () => clearTimeout(id);
  }, [active]);
  return (
    <div className="relative grid h-full place-items-center overflow-hidden bg-black">
      <motion.div initial={false} animate={boom ? { opacity: [1, 0] } : { opacity: 0 }} transition={{ duration: 1.2 }} className="pointer-events-none absolute inset-0 bg-white" />
      <div className="text-center">
        {NAMES.map((n, i) => (
          <motion.div
            key={n}
            initial={false}
            animate={boom ? { scale: [4, 1], rotate: [i * 20 - 20, (i - 1) * 4], opacity: [0, 1] } : { opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.25 + i * 0.25, type: "spring", stiffness: 200 }}
            className="font-serif text-[clamp(60px,15vw,230px)] leading-[0.9]"
            style={{ color: ["#ff3dcb", "#ffe14d", "#36f0ff"][i] }}
          >
            {n}
          </motion.div>
        ))}
        <Link href="/" className="mt-12 inline-block rounded-full border border-white/40 px-6 py-3 text-[15px] text-white/80 hover:bg-white hover:text-black">
          Revenir au sérieux
        </Link>
      </div>
    </div>
  );
}
