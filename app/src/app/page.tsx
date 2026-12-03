import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SiteNav from "@/components/SiteNav";
import TreeGrowth from "@/components/TreeGrowth";
import { ButtonLink, LogoMark } from "@/components/ui";
import Hero from "@/components/landing/Hero";
import Bento from "@/components/landing/Bento";
import LoopSection from "@/components/landing/LoopSection";
import KoiPond from "@/components/fx/KoiPond";
import { SmoothScroll, SplitReveal, Reveal, Counter, Magnetic } from "@/components/fx/Motion";

const band = ["fiches erreurs", "indices gradués", "jamais le corrigé", "correctif validé", "v1 → v2", "vos notations", "vos pièges d'examen"];

function Marquee({ items, className, reverse }: { items: string[]; className: string; reverse?: boolean }) {
  const row = [...items, ...items];
  return (
    <div className={"overflow-hidden whitespace-nowrap py-4 " + className}>
      <div className="marquee flex w-max gap-10" style={reverse ? { animationDirection: "reverse" } : undefined}>
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 font-serif text-[clamp(22px,3vw,40px)] uppercase">
            <span className={i % 2 ? "outline-text" : ""}>{t}</span>
            <span aria-hidden>✺</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const compare = [
  { name: "ChatGPT, Claude, Gemini (mode étude)", v: [false, false, false] },
  { name: "GPT personnalisé, Gems, MagicSchool", v: [true, false, false] },
  { name: "Khanmigo, synthèses Classroom", v: ["partiel", true, false] },
  { name: "Boucle", v: [true, true, true], us: true },
];

function Cell({ v, us }: { v: boolean | string; us?: boolean }) {
  if (v === true) return <span className={"inline-block h-2.5 w-2.5 rounded-full " + (us ? "bg-paper" : "bg-accent shadow-[0_0_12px_#c6ff3d]")} />;
  if (v === false) return <span className="inline-block h-px w-4 bg-faint align-middle" />;
  return <span className="font-mono text-[11px] uppercase tracking-wider text-muted">{v}</span>;
}

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <SiteNav />
      <main className="relative isolate flex-1">
        <TreeGrowth />
        <Hero />

        {/* Bandeaux croisés */}
        <section className="relative overflow-hidden py-14" aria-label="Ce que fait Boucle">
          <Marquee items={band} className="-mx-4 -rotate-2 bg-accent text-paper" />
          <Marquee items={band} reverse className="relative -mx-4 -mt-6 rotate-[1.5deg] border-y border-koi bg-paper text-koi" />
        </section>

        {/* Preuves */}
        <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <div className="grid gap-px overflow-hidden rounded-[28px] border border-line bg-line md:grid-cols-3">
            <Reveal className="bg-paper p-8 md:p-10">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Harvard · 2025</div>
              <div className="mt-6 font-serif text-[clamp(64px,8vw,120px)] leading-none text-accent">
                ×<Counter to={2} />
              </div>
              <p className="mt-5 text-[15px] leading-relaxed text-ink-2">
                Un tuteur IA conçu pour guider sans donner la réponse fait apprendre deux fois plus qu&apos;un cours classique.
              </p>
              <div className="mt-4 font-mono text-[11px] text-faint">Kestin et al., Scientific Reports</div>
            </Reveal>
            <Reveal className="bg-paper p-8 md:p-10" delay={0.08}>
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Maryland · 2026</div>
              <div className="mt-6 font-serif text-[clamp(64px,8vw,120px)] leading-none text-warn">
                <Counter to={2379} />
              </div>
              <p className="mt-5 text-[15px] leading-relaxed text-ink-2">
                étudiants avec un tuteur générique. Résultat : des notes finales plus basses.
              </p>
              <div className="mt-4 font-mono text-[11px] text-faint">Liu et al., EdWorkingPaper 26-1598</div>
            </Reveal>
            <Reveal className="flex flex-col justify-between bg-card p-8 md:p-10" delay={0.16}>
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Donc</div>
              <p className="mt-6 font-serif text-[clamp(24px,2.4vw,34px)] leading-[1.12]">
                Ce n&apos;est pas l&apos;outil qui compte. C&apos;est la façon dont il est <span className="text-cyan">conçu</span> et <span className="text-koi">piloté</span>. Par vous.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Produit */}
        <section id="produit" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-28 md:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SplitReveal text="Trois choses. Un seul effort : *20 minutes* au départ." className="max-w-3xl font-serif text-[clamp(32px,4.4vw,64px)] leading-[1]" />
            <div className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-muted">[ ce que vous obtenez ]</div>
          </div>
          <Bento />
        </section>

        <LoopSection />

        {/* Comparaison */}
        <section className="mx-auto max-w-7xl px-5 py-28 md:px-8">
          <div className="grid gap-14 md:grid-cols-[1fr_1.4fr]">
            <div>
              <div className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-muted">[ pourquoi pas un GPT ? ]</div>
              <SplitReveal text="Un GPT reste tel que vous l'avez écrit. Le vôtre *progresse.*" className="mt-5 font-serif text-[clamp(30px,3.6vw,52px)] leading-[1.02]" />
              <p className="mt-6 max-w-md text-[15.5px] leading-relaxed text-ink-2">
                Créer un chatbot de cours, tout le monde sait le faire. Ce qui manque : savoir ce que vos élèves ne comprennent pas, et corriger le tuteur en conséquence, sans écrire une ligne de prompt.
              </p>
            </div>
            <Reveal className="min-w-0">
              <div className="overflow-x-auto rounded-[24px] border border-line" data-lenis-prevent-horizontal>
                <div className="min-w-[560px]">
                  <div className="grid grid-cols-[1.6fr_repeat(3,1fr)] gap-2 border-b border-line bg-card px-5 py-4 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
                    <span>Outil</span>
                    <span className="text-center">Ancré dans le cours</span>
                    <span className="text-center">Erreurs visibles</span>
                    <span className="text-center">Correctif mesuré</span>
                  </div>
                  {compare.map((r) => (
                    <div
                      key={r.name}
                      className={
                        "grid grid-cols-[1.6fr_repeat(3,1fr)] items-center gap-2 px-5 py-5 text-[14px] transition-colors " +
                        (r.us ? "bg-accent font-semibold text-paper" : "border-b border-line hover:bg-white/[0.03]")
                      }
                    >
                      <span className={r.us ? "flex items-center gap-2 font-serif text-[18px]" : "text-ink-2"}>
                        {r.us && <LogoMark size={20} />}
                        {r.name}
                      </span>
                      {r.v.map((v, i) => (
                        <span key={i} className="text-center">
                          <Cell v={v} us={r.us} />
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Confidentialité */}
        <section className="mx-auto max-w-7xl px-5 pb-28 md:px-8">
          <div className="grid gap-px overflow-hidden rounded-[28px] border border-line bg-line md:grid-cols-3">
            {[
              ["Agrégé par défaut", "Vous voyez des tendances de classe et des extraits anonymisés, jamais en dessous de 5 élèves.", "#36f0ff"],
              ["L'élève garde la main", "Il voit son propre profil d'erreurs. Une séance n'est lisible par vous que s'il la partage.", "#ff3dcb"],
              ["Le skill vous appartient", "Exportable, et compatible avec le modèle d'IA choisi par votre établissement.", "#c6ff3d"],
            ].map(([t, d, c], i) => (
              <Reveal key={t} delay={i * 0.06} className="group bg-paper p-8 transition-colors hover:bg-card md:p-10">
                <div className="flex items-center justify-between font-mono text-[11px] text-faint">
                  <span>P.0{i + 1}</span>
                  <span className="h-2 w-2 rounded-full transition-transform group-hover:scale-150" style={{ background: c, boxShadow: `0 0 14px ${c}` }} />
                </div>
                <div className="mt-10 font-serif text-[22px]">{t}</div>
                <div className="mt-3 text-[14.5px] leading-relaxed text-muted">{d}</div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Appel final : retour à l'étang */}
        <section className="relative overflow-hidden border-t border-line">
          <KoiPond count={5} className="absolute inset-0 h-full w-full opacity-80" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,7,11,0.85)_0%,rgba(6,7,11,0.3)_60%,transparent_85%)]" />
          <div className="pointer-events-none relative mx-auto flex max-w-7xl flex-col items-center px-5 py-36 text-center md:px-8">
            <div className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-muted">[ à vous ]</div>
            <SplitReveal text="Votre prochain TD peut avoir son tuteur *ce soir.*" className="mt-6 max-w-4xl font-serif text-[clamp(36px,6vw,92px)] leading-[0.98]" />
            <div className="pointer-events-auto mt-12">
              <Magnetic strength={0.5}>
                <ButtonLink href="/onboarding" size="lg" variant="warm" className="h-16 px-10 text-[17px] font-semibold">
                  Créer mon tuteur <ArrowUpRight size={20} />
                </ButtonLink>
              </Magnetic>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative overflow-hidden border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 font-mono text-[11.5px] uppercase tracking-[0.14em] text-muted md:px-8">
          <span>Hackathon Reply · AI on Campus · 2026</span>
          <div className="flex gap-6">
            <Link href="/onboarding" className="hover:text-accent">Onboarding</Link>
            <Link href="/t/demo" className="hover:text-cyan">Élève</Link>
            <Link href="/prof/demo" className="hover:text-koi">Prof</Link>
          </div>
        </div>
        <div aria-hidden className="select-none px-3 pb-2 text-center font-serif text-[21vw] leading-[0.8] text-line">
          boucle<span className="text-koi">.</span>
        </div>
      </footer>
    </>
  );
}
