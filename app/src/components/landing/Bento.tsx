"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, FileText, Check } from "lucide-react";
import { Reveal } from "@/components/fx/Motion";
import { cx } from "@/components/ui";

function useCycle(n: number, ms: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(id);
  }, [n, ms]);
  return i;
}

function Tile({ children, className, spot, href, cta, index, tag }: { children: ReactNode; className?: string; spot: string; href: string; cta: string; index: string; tag: string }) {
  return (
    <div
      style={{ "--spot": spot } as CSSProperties}
      className={cx("spot group flex flex-col overflow-hidden rounded-[28px] border border-line bg-card", className)}
    >
      <div className="flex items-center justify-between px-7 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
        <span>[{index}] {tag}</span>
        <Link href={href} className="flex items-center gap-1 transition-colors hover:text-ink" style={{ color: undefined }}>
          {cta} <ArrowUpRight size={13} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
      {children}
    </div>
  );
}

/* 1. L'onboarding compile un skill à partir des fichiers */
function SkillDemo() {
  const phase = useCycle(7, 900);
  const files = ["CM_algo_2026.pdf", "TD1→TD5.pdf", "corrigés.pdf", "annales_2023-25.pdf"];
  const layers = [
    ["Méthode EZ", "#c6ff3d"],
    ["Contenu du cours", "#36f0ff"],
    ["Vos règles", "#ff4f1f"],
    ["Correctifs validés", "#ff3dcb"],
  ];
  return (
    <div className="grid flex-1 gap-4 p-7 pt-5 md:grid-cols-2">
      <div className="space-y-2">
        {files.map((f, i) => (
          <div key={f} className="relative overflow-hidden rounded-xl border border-line bg-paper/60 px-3 py-2.5">
            <motion.div
              className="absolute inset-y-0 left-0 bg-white/[0.06]"
              animate={{ width: phase > i ? "100%" : phase === i ? "55%" : "0%" }}
              transition={{ duration: 0.8 }}
            />
            <div className="relative flex items-center gap-2 font-mono text-[12px] text-ink-2">
              <FileText size={13} className="text-muted" />
              {f}
              {phase > i && <Check size={13} className="ml-auto text-accent" />}
            </div>
          </div>
        ))}
      </div>
      <div className="relative flex flex-col justify-end gap-2 rounded-2xl border border-dashed border-line-2 p-3 pt-9">
        <div className="absolute left-3 top-3 font-mono text-[10.5px] uppercase tracking-[0.16em] text-faint">skill.md</div>
        {layers.map(([l, c], i) => (
          <motion.div
            key={l}
            initial={false}
            animate={{ opacity: phase >= 3 + (3 - i) * 0.5 || phase >= 6 ? 1 : 0.12, y: phase >= 3 ? 0 : 10 }}
            transition={{ duration: 0.5, delay: (3 - i) * 0.08 }}
            className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium text-paper"
            style={{ background: c }}
          >
            {l}
            <span className="font-mono text-[10.5px] opacity-70">L{i + 1}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* 2. L'élève discute avec un tuteur qui ne donne pas la réponse */
const chat = [
  ["s", "Je prends toujours la plus grosse pièce, c'est bon ?"],
  ["t", "Teste avec les pièces {1, 3, 4} pour rendre 6. Combien de pièces ?"],
  ["s", "4+1+1… 3 pièces. Mais 3+3 = 2 ! Le glouton se trompe."],
  ["t", "Exactement. Quelle sous-question te permettrait de ne jamais te tromper ?"],
];
function ChatDemo() {
  const step = useCycle(chat.length + 2, 1500);
  return (
    <div className="flex h-[270px] flex-col justify-end gap-2.5 overflow-hidden p-7 pt-5 [mask-image:linear-gradient(to_bottom,transparent,#000_22%)]">
      <AnimatePresence initial={false}>
        {chat.slice(0, Math.min(step, chat.length)).map(([who, m]) => (
          <motion.div
            key={m}
            layout
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className={cx(
              "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-snug",
              who === "s" ? "self-end rounded-br-md bg-ink text-paper" : "self-start rounded-bl-md border border-line-2 bg-paper/70 text-ink-2"
            )}
          >
            {m}
          </motion.div>
        ))}
      </AnimatePresence>
      {step < chat.length && (
        <div className="flex gap-1 self-start rounded-full border border-line-2 px-3 py-2">
          {[0, 1, 2].map((i) => (
            <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-cyan" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
          ))}
        </div>
      )}
    </div>
  );
}

/* 3. Le prof voit l'erreur dominante et valide un correctif */
function DashDemo() {
  const [v2, setV2] = useState(false);
  const bars = [
    ["Prog. dynamique", v2 ? 38 : 82, "#ff2e74"],
    ["Gloutons", v2 ? 30 : 48, "#ff7a1a"],
    ["Récursivité", 31, "#5b8cff"],
    ["Complexité", 24, "#36f0ff"],
  ] as const;
  return (
    <div className="flex flex-1 flex-col gap-4 p-7 pt-5">
      <div className={cx("rounded-2xl border p-4 transition-colors duration-500", v2 ? "border-accent/40 bg-accent-soft" : "border-warn/40 bg-warn-soft")}>
        <div className={cx("font-mono text-[10.5px] uppercase tracking-[0.16em]", v2 ? "text-accent" : "text-warn")}>{v2 ? "tuteur v2 · mesuré" : "point d'attention · TD4-Q2"}</div>
        <div className="mt-1.5 text-[14px] leading-snug text-ink">
          {v2 ? (
            <>
              Résolu sans le corrigé : <b className="text-accent">58 % → 92 %</b> sur 12 élèves simulés.
            </>
          ) : (
            <>
              <b>45 %</b> des séances butent sur la même erreur : un choix glouton là où il faut une récurrence.
            </>
          )}
        </div>
      </div>
      <div className="space-y-2.5">
        {bars.map(([n, v, c]) => (
          <div key={n}>
            <div className="mb-1 flex justify-between font-mono text-[11px] text-muted">
              <span>{n}</span>
              <span>{v}</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/[0.06]">
              <motion.div className="h-1.5 rounded-full" style={{ background: c, boxShadow: `0 0 14px ${c}` }} initial={{ width: 0 }} whileInView={{ width: `${v}%` }} animate={{ width: `${v}%` }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} viewport={{ once: true }} />
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={() => setV2(!v2)}
        className={cx("mt-auto h-10 cursor-pointer rounded-full text-[13px] font-semibold transition-all", v2 ? "border border-line-2 text-ink-2 hover:border-ink" : "bg-accent text-paper hover:shadow-[0_0_30px_-6px_#c6ff3d]")}
      >
        {v2 ? "Revenir à v1" : "Accepter le correctif → v2"}
      </button>
    </div>
  );
}

export default function Bento() {
  return (
    <div className="grid gap-4 md:grid-cols-6">
      <Reveal className="md:col-span-4">
        <Tile index="01" tag="onboarding guidé" href="/onboarding" cta="lancer" spot="#c6ff3d" className="h-full min-h-[420px]">
          <div className="px-7 pt-6">
            <h3 className="font-serif text-[28px] leading-tight">Votre skill de matière.</h3>
            <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-muted">
              Vous déposez vos fichiers. On en extrait notions, méthodes et pièges, puis on vous pose huit questions de pédagogie. Vous repartez avec un tuteur à votre image, testé avant publication.
            </p>
          </div>
          <SkillDemo />
        </Tile>
      </Reveal>
      <Reveal className="md:col-span-2" delay={0.08}>
        <Tile index="02" tag="élève" href="/t/demo" cta="essayer" spot="#36f0ff" className="h-full min-h-[420px]">
          <div className="px-7 pt-6">
            <h3 className="font-serif text-[28px] leading-tight">Un tuteur exigeant.</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted">Indices gradués. Le corrigé sert à vérifier, jamais à être recopié.</p>
          </div>
          <ChatDemo />
        </Tile>
      </Reveal>
      <Reveal className="md:col-span-3" delay={0.05}>
        <Tile index="03" tag="prof" href="/prof/demo" cta="ouvrir" spot="#ff2e74" className="h-full min-h-[440px]">
          <div className="px-7 pt-6">
            <h3 className="font-serif text-[28px] leading-tight">Le tableau de bord de la classe.</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted">Fiches erreurs, rapport de la semaine, et un correctif à valider en un clic. Essayez :</p>
          </div>
          <DashDemo />
        </Tile>
      </Reveal>
      <Reveal className="md:col-span-3" delay={0.12}>
        <div className="spot flex h-full min-h-[440px] flex-col justify-between overflow-hidden rounded-[28px] border border-line bg-koi p-7 text-paper" style={{ "--spot": "#06070b" } as CSSProperties}>
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/70">[04] le différenciant</div>
          <div>
            <div className="font-serif text-[clamp(44px,6vw,88px)] leading-[0.9]">v1 → v2</div>
            <p className="mt-5 max-w-md text-[16px] font-medium leading-relaxed">
              Un GPT reste tel que vous l&apos;avez écrit. Le vôtre progresse : chaque erreur récurrente devient un correctif, vous le validez, on mesure l&apos;effet.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
            {["validé par vous", "versionné", "mesuré", "réversible"].map((t) => (
              <span key={t} className="rounded-full border border-paper/30 px-3 py-1.5">{t}</span>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
