"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import KoiPond from "@/components/fx/KoiPond";
import { Magnetic, SplitReveal } from "@/components/fx/Motion";
import { ButtonLink } from "@/components/ui";

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <KoiPond className="absolute inset-0 h-full w-full" count={9} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(12,12,16,0.85)_0%,rgba(12,12,16,0.3)_55%,transparent_80%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-paper to-transparent" />

      <div className="pointer-events-none relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-28 md:px-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="text-[15px] font-medium text-accent">
          Pour les enseignants du supérieur
        </motion.div>

        <SplitReveal
          as="h1"
          delay={0.1}
          text="Créez le tuteur IA de votre cours."
          className="mt-5 max-w-[14ch] font-serif text-[clamp(42px,7.4vw,112px)] leading-[0.98]"
        />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          className="mt-8 max-w-xl"
        >
          <p className="text-[18px] leading-relaxed text-ink-2">
            Vous déposez votre cours. Boucle en fait un tuteur que vos élèves ajoutent à leur IA. Vous voyez où ils bloquent, et le tuteur s&apos;améliore avec vous.
          </p>
          <div className="pointer-events-auto mt-9 flex flex-wrap items-center gap-5">
            <Magnetic>
              <ButtonLink href="/onboarding" size="lg" variant="warm" className="h-14 px-8 text-[16px] font-semibold">
                Créer mon tuteur <ArrowRight size={18} />
              </ButtonLink>
            </Magnetic>
            <Link href="#comment" className="text-[15px] text-ink-2 underline decoration-line-2 underline-offset-[6px] transition-colors hover:text-ink hover:decoration-ink">
              Comment ça marche
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
