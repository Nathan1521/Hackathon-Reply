import { ArrowRight } from "lucide-react";
import SiteNav from "@/components/SiteNav";
import Link from "next/link";
import { ButtonLink, LogoMark } from "@/components/ui";
import Hero from "@/components/landing/Hero";
import Flow from "@/components/landing/Flow";
import { SmoothScroll, SplitReveal, Magnetic } from "@/components/fx/Motion";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <SiteNav />
      <main className="flex-1">
        <Hero />

        <section className="mx-auto max-w-5xl px-5 py-28 text-center md:px-8">
          <SplitReveal
            text="L'IA, vos élèves l'utilisent déjà. La question, c'est de savoir s'ils l'utilisent *pour apprendre.*"
            className="font-serif text-[clamp(28px,4vw,54px)] leading-[1.08]"
          />
        </section>

        <section id="comment" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-28 md:px-8">
          <h2 className="mb-16 font-serif text-[clamp(32px,4.4vw,60px)] leading-none">Comment ça marche</h2>
          <Flow />
        </section>

        <section className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 py-24 md:flex-row md:items-center md:px-8">
            <SplitReveal text="Votre prochain TD peut avoir son tuteur *ce soir.*" className="max-w-2xl font-serif text-[clamp(30px,4vw,54px)] leading-[1.02]" />
            <Magnetic>
              <ButtonLink href="/onboarding" size="lg" variant="warm" className="h-14 px-8 text-[16px] font-semibold">
                Créer mon tuteur <ArrowRight size={18} />
              </ButtonLink>
            </Magnetic>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13px] text-muted md:px-8">
          <span className="flex items-center gap-2 font-serif text-[16px] text-ink">
            <LogoMark />
            <span>
              boucle
              {/* bouton caché : le point mène à /brainrot */}
              <Link href="/brainrot" aria-label="?" className="-my-2 -mr-2 inline-block cursor-default py-2 pr-2 text-koi">
                .
              </Link>
            </span>
          </span>
          <span>Hackathon Reply · AI on Campus · 2026</span>
        </div>
      </footer>
    </>
  );
}
