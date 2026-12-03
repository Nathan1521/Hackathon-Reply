"use client";

import Link from "next/link";
import { ArrowUpRight, MousePointerClick } from "lucide-react";
import { motion } from "motion/react";
import KoiPond from "@/components/fx/KoiPond";
import { Magnetic, SplitReveal } from "@/components/fx/Motion";
import { ButtonLink } from "@/components/ui";

const hud = [
  ["01", "Créer", "20 min, depuis vos TD"],
  ["02", "Déployer", "un lien pour la classe"],
  ["03", "Observer", "des fiches erreurs, pas des chats"],
  ["04", "Améliorer", "correctif validé · v1 → v2"],
];

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <KoiPond className="absolute inset-0 h-full w-full" count={11} />
      {/* vignette : le texte reste lisible, l'étang respire autour */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_45%,rgba(6,7,11,0.82)_0%,rgba(6,7,11,0.25)_55%,transparent_80%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-paper to-transparent" />

      <div className="pointer-events-none relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pb-10 pt-28 md:px-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-3 font-mono text-[11.5px] uppercase tracking-[0.2em] text-ink-2"
        >
          <span className="relative flex h-2 w-2">
            <span className="breathe absolute inset-0 rounded-full bg-accent" />
            <span className="relative h-2 w-2 rounded-full bg-accent" />
          </span>
          Tuteur IA · enseignement supérieur · v2.0
        </motion.div>

        <SplitReveal
          as="h1"
          delay={0.15}
          text="Le tuteur IA qui apprend des *erreurs* de vos élèves."
          className="mt-6 max-w-[15ch] font-serif text-[clamp(40px,7.2vw,112px)] leading-[0.98]"
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
          className="mt-8 flex max-w-xl flex-col gap-8"
        >
          <p className="text-[17px] leading-relaxed text-ink-2 md:text-[18px]">
            Vous créez le tuteur de votre matière en 20 minutes. Il fait chercher vos élèves sans donner le corrigé. Vous voyez où ils bloquent avant le partiel, et chaque correctif que vous validez le rend meilleur.
          </p>
          <div className="pointer-events-auto flex flex-wrap items-center gap-3">
            <Magnetic>
              <ButtonLink href="/onboarding" size="lg" variant="warm" className="text-[15px] font-semibold">
                Créer mon tuteur <ArrowUpRight size={18} />
              </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href="/prof/demo" size="lg" variant="outline">
                Voir un tableau de bord
              </ButtonLink>
            </Magnetic>
            <Link href="/t/demo" className="ml-1 font-mono text-[12px] uppercase tracking-[0.14em] text-muted underline decoration-line-2 underline-offset-[6px] transition-colors hover:text-cyan hover:decoration-cyan">
              ou essayer en élève
            </Link>
          </div>
        </motion.div>
      </div>

      <div className="pointer-events-none absolute right-5 top-24 hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted md:flex">
        <MousePointerClick size={13} /> cliquez dans l&apos;eau
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-2 border-t border-white/10 md:grid-cols-4">
        {hud.map(([n, t, d], i) => (
          <motion.div
            key={n}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 + i * 0.08 }}
            className="border-white/10 px-5 py-5 md:px-8 [&:not(:last-child)]:border-r"
          >
            <div className="font-mono text-[11px] text-faint">[{n}]</div>
            <div className="mt-1 font-serif text-[17px]">{t}</div>
            <div className="mt-0.5 text-[13px] text-muted">{d}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
