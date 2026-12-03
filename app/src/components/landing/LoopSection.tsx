"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import KoiPond from "@/components/fx/KoiPond";
import { SplitReveal } from "@/components/fx/Motion";
import { cx } from "@/components/ui";

const steps = [
  { t: "Créer", c: "#c6ff3d", d: "Vous déposez cours, TD et corrigés. On pose les bonnes questions. Le skill est prêt en 20 minutes." },
  { t: "Déployer", c: "#36f0ff", d: "Vos élèves ouvrent un lien. Le tuteur les fait chercher, donne des indices gradués, jamais le corrigé." },
  { t: "Observer", c: "#ff3dcb", d: "Chaque séance devient une fiche erreur : notion, type d'erreur, extrait, résolution." },
  { t: "Améliorer", c: "#ff4f1f", d: "Un correctif ciblé vous est proposé. Vous validez, le tuteur passe en v2, on mesure l'effet." },
];
// positions autour de l'anneau : haut, droite, bas, gauche (sens horaire)
const pos = ["left-1/2 top-[6%] -translate-x-1/2", "right-[4%] top-1/2 -translate-y-1/2", "left-1/2 bottom-[6%] -translate-x-1/2", "left-[4%] top-1/2 -translate-y-1/2"];

export default function LoopSection() {
  const lead = useRef(0);
  const [active, setActive] = useState(0);
  const pinned = useRef<number | null>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const a = lead.current; // -π..π, 0 = droite, π/2 = bas
      const idx = ((Math.round((a + Math.PI / 2) / (Math.PI / 2)) % 4) + 4) % 4;
      const next = pinned.current ?? idx;
      setActive((p) => (p === next ? p : next));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section id="boucle" className="relative overflow-hidden border-y border-line bg-[#05060a]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-28 md:grid-cols-[1fr_1.1fr] md:px-8">
        <div>
          <div className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-muted">[ la boucle ]</div>
          <SplitReveal
            text="Les autres outils s'arrêtent au constat. Nous allons jusqu'à l'action *mesurée.*"
            className="mt-5 font-serif text-[clamp(30px,3.6vw,52px)] leading-[1.02]"
          />
          <div className="mt-10 space-y-1">
            {steps.map((s, i) => (
              <button
                key={s.t}
                onMouseEnter={() => (pinned.current = i)}
                onMouseLeave={() => (pinned.current = null)}
                className={cx(
                  "group flex w-full cursor-pointer items-start gap-5 border-t border-line py-4 text-left transition-colors",
                  i === active ? "text-ink" : "text-faint hover:text-ink-2"
                )}
              >
                <span className="mt-1 font-mono text-[11px]">0{i + 1}</span>
                <span className="flex-1">
                  <span className="flex items-center gap-3 font-serif text-[22px]">
                    {s.t}
                    <motion.span
                      className="h-2 w-2 rounded-full"
                      style={{ background: s.c, boxShadow: `0 0 16px ${s.c}` }}
                      animate={{ scale: i === active ? 1 : 0, opacity: i === active ? 1 : 0 }}
                    />
                  </span>
                  <motion.span
                    initial={false}
                    animate={{ height: i === active ? "auto" : 0, opacity: i === active ? 1 : 0 }}
                    className="block overflow-hidden text-[14.5px] leading-relaxed text-muted"
                  >
                    <span className="block pt-1.5">{s.d}</span>
                  </motion.span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-6 font-mono text-[11.5px] uppercase tracking-[0.14em] text-faint">
            ↳ Le tuteur ne change jamais tout seul. Chaque correctif passe par vous.
          </div>
        </div>

        <div className="relative aspect-square w-full">
          <KoiPond mode="orbit" count={6} leadRef={lead} className="absolute inset-0 h-full w-full [mask-image:radial-gradient(circle,#000_55%,transparent_71%)]" />
          {steps.map((s, i) => (
            <div key={s.t} className={cx("pointer-events-none absolute", pos[i])}>
              <div
                className={cx(
                  "rounded-full border px-4 py-1.5 font-mono text-[11.5px] uppercase tracking-[0.16em] backdrop-blur transition-all duration-500",
                  i === active ? "scale-110 text-paper" : "border-line-2 bg-paper/60 text-muted"
                )}
                style={i === active ? { background: s.c, borderColor: s.c, boxShadow: `0 0 40px -6px ${s.c}` } : undefined}
              >
                {s.t}
              </div>
            </div>
          ))}
          <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <div className="font-serif text-[clamp(36px,5vw,64px)] leading-none">
              v<motion.span key={active === 3 ? "b" : "a"} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block text-koi">{active === 3 ? 2 : 1}</motion.span>
            </div>
            <div className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.2em] text-faint">skill de matière</div>
          </div>
        </div>
      </div>
    </section>
  );
}
