"use client";

import { useState } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { Volume2, VolumeX } from "lucide-react";
import { SmoothScroll } from "@/components/fx/Motion";
import { Scene, audio, sfx, setMuted, NAMES } from "@/components/brainrot/core";
import { Explosion, Lasers, Hyperspace, Matrix, Fireworks, Gravity, LavaLamp, DVD, BlackHole } from "@/components/brainrot/scenes2d";
import { TorusKnot, Tunnel, Kaleido } from "@/components/brainrot/scenes3d";
import { Intro, Text3D, Giraffe, Confetti, BeerKeg, Spiral, FlipGrid, Finale } from "@/components/brainrot/scenesDom";

// Ordre et hauteur (en vh) de chaque tableau : ~30 écrans, environ 2 minutes de défilement.
const SCENES = [
  { C: Intro, h: 120 },
  { C: Explosion, h: 160 },
  { C: Text3D, h: 220 },
  { C: TorusKnot, h: 180 },
  { C: Lasers, h: 150 },
  { C: Hyperspace, h: 200 },
  { C: Giraffe, h: 240 },
  { C: Matrix, h: 130 },
  { C: Confetti, h: 140 },
  { C: BeerKeg, h: 220 },
  { C: Tunnel, h: 200 },
  { C: Fireworks, h: 150 },
  { C: Kaleido, h: 180 },
  { C: Spiral, h: 200 },
  { C: Gravity, h: 160 },
  { C: FlipGrid, h: 200 },
  { C: LavaLamp, h: 140 },
  { C: DVD, h: 150 },
  { C: BlackHole, h: 200 },
  { C: Finale, h: 120 },
];

export default function Brainrot() {
  const [started, setStarted] = useState(false);
  const [mute, setMute] = useState(false);
  const { scrollYProgress } = useScroll();

  return (
    <div className="bg-black text-white">
      <SmoothScroll />
      <motion.div style={{ scaleX: scrollYProgress }} className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-[linear-gradient(90deg,#ff3dcb,#ffe14d,#36f0ff)]" />
      <button
        onClick={() => {
          setMuted(!mute);
          setMute(!mute);
        }}
        className="fixed bottom-5 right-5 z-50 grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-white/15 backdrop-blur hover:bg-white/30"
        aria-label={mute ? "Activer le son" : "Couper le son"}
      >
        {mute ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>

      <AnimatePresence>
        {!started && (
          <motion.button
            exit={{ opacity: 0, scale: 1.4 }}
            transition={{ duration: 0.5 }}
            onClick={() => {
              audio();
              sfx.boom(1.2);
              setStarted(true);
            }}
            className="fixed inset-0 z-[60] grid cursor-pointer place-items-center bg-black"
          >
            <div className="text-center">
              <div className="font-serif text-[clamp(40px,9vw,120px)] leading-[0.9]">
                {NAMES.map((n) => (
                  <div key={n}>{n}</div>
                ))}
              </div>
              <div className="mt-10 inline-block animate-pulse rounded-full border border-white/50 px-8 py-3 font-mono text-[15px] tracking-[0.3em]">MONTE LE SON · CLIQUE</div>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {SCENES.map(({ C, h }, i) => (
        <Scene key={i} height={h} render={(p, active) => <C p={p} active={active && started} />} />
      ))}
    </div>
  );
}
