"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowDown, Check, FileText, Plug, RotateCcw } from "lucide-react";
import { Reveal } from "@/components/fx/Motion";
import TreeGrowth from "@/components/TreeGrowth";

function Chip({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "accent" | "warn" }) {
  const t = { default: "border-line-2 text-ink-2", accent: "border-accent/30 bg-accent-soft text-accent", warn: "border-warn/30 bg-warn-soft text-warn" }[tone];
  return <span className={"inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] " + t}>{children}</span>;
}

const steps: { who: string; t: string; d: string; visual: ReactNode }[] = [
  {
    who: "Vous",
    t: "Déposez votre cours",
    d: "Cours, TD, corrigés. Puis quelques questions sur votre façon d'enseigner.",
    visual: (
      <div className="flex flex-wrap gap-2">
        {["Cours_Algo_L2.pdf", "TD4.pdf", "Corrigés.pdf"].map((f) => (
          <Chip key={f}>
            <FileText size={13} className="text-muted" /> {f}
          </Chip>
        ))}
      </div>
    ),
  },
  {
    who: "Boucle",
    t: "Écrit votre tuteur",
    d: "Un skill avec votre méthode, vos notations et vos pièges d'examen. Il fait chercher l'élève, sans donner le corrigé.",
    visual: (
      <div className="rounded-xl border border-line bg-paper/70 px-4 py-3 font-mono text-[12.5px] leading-relaxed text-ink-2">
        <div className="text-muted"># Tuteur · Algorithmique L2</div>
        <div>- L&apos;élève cherche d&apos;abord.</div>
        <div>- 3 indices gradués, jamais le corrigé.</div>
      </div>
    ),
  },
  {
    who: "Vos élèves",
    t: "L'ajoutent à leur Claude",
    d: "Un fichier à importer, un connecteur à accepter. C'est une ressource libre : ils l'utilisent quand ils veulent.",
    visual: (
      <div className="flex flex-wrap gap-2">
        <Chip tone="accent">
          <Check size={13} /> Skill « Algorithmique L2 »
        </Chip>
        <Chip tone="accent">
          <Plug size={13} /> Connecteur Boucle
        </Chip>
      </div>
    ),
  },
  {
    who: "Vous",
    t: "Voyez où ils bloquent",
    d: "Chaque difficulté remonte, anonymisée et classée par notion, dans votre tableau de bord.",
    visual: (
      <div className="rounded-xl border border-line bg-paper/70 px-4 py-3">
        <div className="flex items-center gap-2 text-[12.5px] text-warn">
          <span className="h-2 w-2 rounded-full bg-warn" /> Erreur conceptuelle · Programmation dynamique
        </div>
        <div className="mt-1 text-[14px]">Choisit la plus grosse pièce sans vérifier que c&apos;est optimal.</div>
      </div>
    ),
  },
  {
    who: "Vous",
    t: "Améliorez le tuteur",
    d: "Une erreur revient ? Boucle propose une règle à ajouter. Vous validez, et tous vos élèves ont la nouvelle version.",
    visual: (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-accent/25 bg-accent-soft px-4 py-3">
        <span className="flex-1 text-[14px] text-ink">+ Faire tester un contre-exemple avant tout indice.</span>
        <span className="rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-paper">Valider</span>
      </div>
    ),
  },
];

export default function Flow() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <div className="grid gap-12 md:grid-cols-[1fr_300px] md:gap-16">
      <div ref={ref} className="relative">
        {/* fil qui se remplit au défilement */}
        <div className="absolute bottom-10 left-[19px] top-5 w-px bg-line-2" />
        <motion.div style={{ scaleY: fill }} className="absolute bottom-10 left-[19px] top-5 w-px origin-top bg-accent" />

        <ol className="space-y-14">
          {steps.map((s, i) => (
            <li key={s.t} className="relative pl-16">
              <span className="absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full border border-line-2 bg-paper font-serif text-[15px]">
                {i + 1}
              </span>
              {i < steps.length - 1 && <ArrowDown size={16} className="absolute -bottom-10 left-[12px] text-faint" />}
              <Reveal y={16}>
                <div className="text-[13px] font-medium text-accent">{s.who}</div>
                <h3 className="mt-1 font-serif text-[clamp(24px,2.6vw,34px)] leading-tight">{s.t}</h3>
                <p className="mt-2 max-w-lg text-[16px] leading-relaxed text-muted">{s.d}</p>
                <div className="mt-5 max-w-lg">{s.visual}</div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-12 pl-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-line-2 px-4 py-2 text-[14px] text-ink-2">
            <RotateCcw size={15} className="text-accent" /> Et on revient à l&apos;étape 2 : le tuteur mis à jour arrive chez tous vos élèves.
          </div>
        </Reveal>
      </div>
      <div className="hidden md:block">
        <div className="sticky top-32">
          <TreeGrowth track={ref} className="h-auto w-full [mask-image:radial-gradient(ellipse_at_center,#000_58%,transparent_74%)]" />
          <p className="mt-2 text-center text-[13px] text-muted">Chaque erreur remontée fait grandir le tuteur.</p>
        </div>
      </div>
    </div>
  );
}
