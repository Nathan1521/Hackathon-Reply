"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Copy, Download, FileText, Loader2, Plug, Plus, Upload, X } from "lucide-react";
import { Logo, Button, ButtonLink, cx } from "@/components/ui";
import TutorChat from "@/components/TutorChat";
import { DEMO_NOTIONS, DEMO_TRAPS, DEMO_MANDATORY_STEPS, EXERCISES } from "@/lib/course-content";
import { type OnboardingAnswers, buildSkill, defaultAnswers, hintLadder, slugify } from "@/lib/skill";
import { buildSkillFile, MCP_URL } from "@/lib/skill-file";
import { supabase } from "@/lib/supabase";

const STEPS = ["Cours", "Documents", "Pédagogie", "Votre tuteur", "Partage"];
const LEVELS = ["Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2", "Prépa", "École d'ingénieurs", "BUT / BTS"];

const DEMO_FILES: OnboardingAnswers["files"] = [
  { name: "Cours_Algo_L2_chap1-5.pdf", kind: "cours", size: 2400000 },
  { name: "TD1_complexite.pdf", kind: "td", size: 180000 },
  { name: "TD3_gloutons.pdf", kind: "td", size: 210000 },
  { name: "TD4_prog_dynamique.pdf", kind: "td", size: 230000 },
  { name: "Corriges_TD1-TD5.pdf", kind: "corrige", size: 900000 },
  { name: "Partiel_2025.pdf", kind: "annale", size: 320000 },
];

function guessKind(name: string): OnboardingAnswers["files"][number]["kind"] {
  const n = name.toLowerCase();
  if (/corrig|solution/.test(n)) return "corrige";
  if (/partiel|annale|exam|ds/.test(n)) return "annale";
  if (/td|tp|exo|feuille/.test(n)) return "td";
  return "cours";
}

function emptyAnswers(): OnboardingAnswers {
  const a = defaultAnswers(DEMO_NOTIONS, DEMO_TRAPS, DEMO_MANDATORY_STEPS);
  return { ...a, courseName: "", level: "", institution: "", teacherName: "", studentCount: "", notions: [], traps: [] };
}

/* ---------- briques ---------- */

function Title({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div>
      <h1 className="font-serif text-[clamp(32px,4.6vw,56px)] leading-[1.02]">{children}</h1>
      {sub && <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-muted">{sub}</p>}
    </div>
  );
}

function Option({ on, onClick, t, d, tag }: { on: boolean; onClick: () => void; t: string; d?: string; tag?: string }) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cx(
        "relative cursor-pointer rounded-2xl border p-5 text-left transition-colors",
        on ? "border-accent bg-accent-soft" : "border-line-2 hover:border-ink-2"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-[17px] font-medium">{t}</span>
        {on ? (
          <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-paper">
            <Check size={14} strokeWidth={3} />
          </span>
        ) : (
          tag && <span className="text-[12.5px] text-accent">{tag}</span>
        )}
      </div>
      {d && <div className="mt-1.5 text-[14px] leading-snug text-muted">{d}</div>}
    </motion.button>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "cursor-pointer rounded-full border px-4 py-2 text-[14.5px] transition-colors",
        on ? "border-accent bg-accent-soft text-ink" : "border-line-2 text-muted hover:border-ink-2 hover:text-ink"
      )}
    >
      {on && <Check size={13} className="mr-1.5 inline text-accent" />}
      {children}
    </button>
  );
}

/* ---------- page ---------- */

const KEY = "boucle-onboarding-v2";

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [a, setA] = useState<OnboardingAnswers>(emptyAnswers);
  const [analysis, setAnalysis] = useState<"idle" | "running" | "done">("idle");
  const [q, setQ] = useState(0);
  const [published, setPublished] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (s) {
        /* eslint-disable react-hooks/set-state-in-effect */
        if (s.a) setA(s.a);
        if (typeof s.step === "number") setStep(s.step);
        if (s.analysis === "done") setAnalysis("done");
        if (s.published) setPublished(s.published);
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ a, step, analysis, published }));
    } catch {}
  }, [a, step, analysis, published, loaded]);

  const set = <K extends keyof OnboardingAnswers>(k: K, v: OnboardingAnswers[K]) => setA((p) => ({ ...p, [k]: v }));

  function go(n: number) {
    setDir(n > step ? 1 : -1);
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const canNext = [a.courseName.trim().length > 2 && !!a.level, analysis === "done" && a.notions.some((n) => n.enabled), q >= 3, true, true][step];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5">
          <Logo />
          <ol className="hidden items-center gap-1 md:flex">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-1">
                <button
                  disabled={i > step && !published}
                  onClick={() => go(i)}
                  className={cx(
                    "flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-[13.5px] transition-colors disabled:cursor-default",
                    i === step ? "bg-card text-ink" : i < step ? "text-ink-2 hover:text-ink" : "text-faint"
                  )}
                >
                  <span className={cx("grid h-5 w-5 place-items-center rounded-full text-[11px]", i < step ? "bg-accent text-paper" : i === step ? "bg-ink text-paper" : "border border-line-2")}>
                    {i < step ? <Check size={11} strokeWidth={3} /> : i + 1}
                  </span>
                  {s}
                </button>
                {i < STEPS.length - 1 && <span className="h-px w-4 bg-line-2" />}
              </li>
            ))}
          </ol>
          <Link href="/" className="text-[14px] text-muted hover:text-ink">
            Quitter
          </Link>
        </div>
        <div className="h-px bg-line">
          <motion.div className="h-full bg-accent" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: 0.5 }} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-14 md:py-20">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {step === 0 && <StepCourse a={a} set={set} onEnter={() => canNext && go(1)} />}
            {step === 1 && <StepDocs a={a} set={set} analysis={analysis} setAnalysis={setAnalysis} />}
            {step === 2 && <StepPedago a={a} set={set} q={q} setQ={setQ} />}
            {step === 3 && <StepTutor a={a} />}
            {step === 4 && <StepShare a={a} published={published} setPublished={setPublished} />}
          </motion.div>
        </AnimatePresence>

        {!(step === 4 && published) && (
          <div className="mt-14 flex items-center justify-between">
            <Button variant="ghost" onClick={() => (step === 2 && q > 0 ? setQ(q - 1) : go(Math.max(0, step - 1)))} disabled={step === 0}>
              <ArrowLeft size={16} /> Retour
            </Button>
            {step < 4 && (
              <Button variant="warm" size="lg" onClick={() => go(step + 1)} disabled={!canNext} className="font-semibold">
                {step === 2 ? "Écrire mon tuteur" : step === 3 ? "Publier" : "Continuer"} <ArrowRight size={16} />
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

/* ---------- 1. Cours ---------- */

type SetFn = <K extends keyof OnboardingAnswers>(k: K, v: OnboardingAnswers[K]) => void;

function StepCourse({ a, set, onEnter }: { a: OnboardingAnswers; set: SetFn; onEnter: () => void }) {
  return (
    <div>
      <Title sub="Cinq étapes, une vingtaine de minutes. Rien n'est envoyé à vos élèves avant que vous ne le décidiez.">Quel cours voulez-vous équiper&nbsp;?</Title>
      <input
        autoFocus
        value={a.courseName}
        onChange={(e) => set("courseName", e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter()}
        placeholder="Nom du cours"
        className="mt-12 w-full border-b border-line-2 bg-transparent pb-3 font-serif text-[clamp(24px,3vw,36px)] outline-none transition-colors placeholder:text-faint focus:border-accent"
      />
      <div className="mt-10 text-[14px] text-muted">Niveau</div>
      <div className="mt-3 flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <Pill key={l} on={a.level === l} onClick={() => set("level", l)}>
            {l}
          </Pill>
        ))}
      </div>
      <div className="mt-10 text-[14px] text-muted">Votre nom, tel que vos élèves le verront</div>
      <input
        value={a.teacherName}
        onChange={(e) => set("teacherName", e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter()}
        placeholder="Ex. Mme Martin"
        className="mt-3 w-full max-w-sm border-b border-line-2 bg-transparent pb-2 text-[18px] outline-none placeholder:text-faint focus:border-accent"
      />
      <button
        onClick={() => {
          set("courseName", "Algorithmique et complexité");
          set("level", "Licence 2");
          set("teacherName", "Mme Martin");
          set("institution", "Université Paris-Saclay");
        }}
        className="mt-10 block cursor-pointer text-[14px] text-accent hover:underline"
      >
        Remplir avec l&apos;exemple de démo
      </button>
    </div>
  );
}

/* ---------- 2. Documents ---------- */

function StepDocs({ a, set, analysis, setAnalysis }: { a: OnboardingAnswers; set: SetFn; analysis: string; setAnalysis: (s: "idle" | "running" | "done") => void }) {
  const [k, setK] = useState(0);
  const [draft, setDraft] = useState("");
  const add = (fs: OnboardingAnswers["files"]) => {
    set("files", [...a.files, ...fs]);
    setAnalysis("idle");
  };
  function run() {
    setAnalysis("running");
    setK(0);
    [1, 2, 3].forEach((i) => setTimeout(() => setK(i), i * 700));
    setTimeout(() => {
      set("notions", DEMO_NOTIONS.map((n) => ({ id: n.id, name: n.name, td: n.td, enabled: true })));
      set("traps", DEMO_TRAPS.map((t) => ({ text: t, enabled: true })));
      setAnalysis("done");
    }, 2600);
  }

  return (
    <div>
      <Title sub="Cours, TD, corrigés, annales. Les corrigés restent cachés : le tuteur s'en sert pour vérifier, jamais pour les montrer.">Déposez vos documents.</Title>

      {analysis !== "done" && (
        <>
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              add(Array.from(e.dataTransfer.files).map((f) => ({ name: f.name, kind: guessKind(f.name), size: f.size })));
            }}
            className="mt-10 flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-line-2 px-6 py-14 text-center transition-colors hover:border-accent hover:bg-accent-soft/40"
          >
            <Upload size={22} className="text-accent" />
            <div className="mt-4 text-[17px]">Glissez vos fichiers ici, ou cliquez</div>
            <div className="mt-1 text-[14px] text-muted">PDF, Word, LaTeX, Markdown</div>
            <input type="file" multiple className="hidden" onChange={(e) => add(Array.from(e.target.files ?? []).map((f) => ({ name: f.name, kind: guessKind(f.name), size: f.size })))} />
          </label>
          {a.files.length === 0 && (
            <button onClick={() => add(DEMO_FILES)} className="mt-4 cursor-pointer text-[14px] text-accent hover:underline">
              Utiliser le pack de démo (Algorithmique L2)
            </button>
          )}
          {a.files.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {a.files.map((f, i) => (
                <span key={i} className="inline-flex items-center gap-2 rounded-full border border-line-2 py-1.5 pl-3 pr-2 text-[13.5px] text-ink-2">
                  <FileText size={13} className="text-muted" /> {f.name}
                  <button onClick={() => set("files", a.files.filter((_, j) => j !== i))} className="cursor-pointer text-faint hover:text-ink" aria-label="Retirer">
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}
          {a.files.length > 0 && analysis === "idle" && (
            <Button variant="warm" size="lg" className="mt-8 font-semibold" onClick={run}>
              Analyser mes documents
            </Button>
          )}
          {analysis === "running" && (
            <div className="mt-8 space-y-3">
              {["Lecture des fichiers", "Repérage des notions", "Recherche des pièges dans les corrigés et annales"].map((l, i) => (
                <motion.div key={l} initial={{ opacity: 0, x: -8 }} animate={{ opacity: i <= k ? 1 : 0.3, x: 0 }} className="flex items-center gap-3 text-[16px]">
                  {i < k ? <Check size={17} className="text-accent" /> : i === k ? <Loader2 size={17} className="animate-spin text-accent" /> : <span className="h-4 w-4 rounded-full border border-line-2" />}
                  {l}
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      {analysis === "done" && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-10 space-y-10">
          <div>
            <div className="text-[15px] text-ink-2">
              <b className="text-ink">{a.notions.filter((n) => n.enabled).length} notions</b> trouvées. Retirez celles qui ne sont pas au programme.
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {a.notions.map((n, i) => (
                <Pill key={n.id} on={n.enabled} onClick={() => set("notions", a.notions.map((x, j) => (j === i ? { ...x, enabled: !x.enabled } : x)))}>
                  {n.name}
                </Pill>
              ))}
            </div>
          </div>
          <div>
            <div className="text-[15px] text-ink-2">
              <b className="text-ink">{a.traps.filter((t) => t.enabled).length} pièges d&apos;examen</b> repérés dans vos corrigés. Le tuteur les surveillera.
            </div>
            <div className="mt-4 space-y-2">
              {a.traps.map((t, i) => (
                <button
                  key={i}
                  onClick={() => set("traps", a.traps.map((x, j) => (j === i ? { ...x, enabled: !x.enabled } : x)))}
                  className={cx("flex w-full cursor-pointer items-start gap-3 rounded-xl px-1 py-1.5 text-left text-[15px] transition-colors", t.enabled ? "text-ink" : "text-faint line-through")}
                >
                  <span className={cx("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border", t.enabled ? "border-accent bg-accent text-paper" : "border-line-2")}>
                    {t.enabled && <Check size={12} strokeWidth={3} />}
                  </span>
                  {t.text}
                </button>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (draft.trim()) {
                    set("traps", [...a.traps, { text: draft.trim(), enabled: true }]);
                    setDraft("");
                  }
                }}
                className="flex items-center gap-3 pt-1"
              >
                <Plus size={16} className="ml-1 text-muted" />
                <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ajouter un piège que vous voyez chaque année…" className="flex-1 border-b border-line-2 bg-transparent py-1.5 text-[15px] outline-none placeholder:text-faint focus:border-accent" />
              </form>
            </div>
          </div>
          <button onClick={() => setAnalysis("idle")} className="cursor-pointer text-[13px] text-muted hover:text-ink">
            Changer les documents
          </button>
        </motion.div>
      )}
    </div>
  );
}

/* ---------- 3. Pédagogie : une question à la fois ---------- */

function StepPedago({ a, set, q, setQ }: { a: OnboardingAnswers; set: SetFn; q: number; setQ: (n: number) => void }) {
  const next = () => setTimeout(() => setQ(Math.min(q + 1, 3)), 280);
  const questions = [
    {
      t: "Vos élèves peuvent-ils voir la solution complète\u00a0?",
      body: (
        <div className="grid gap-3 sm:grid-cols-3">
          {(
            [
              ["jamais", "Jamais", "Le tuteur guide jusqu'au bout, sans rédiger la solution."],
              ["apres_indices", "Après avoir cherché", "Une tentative et tous les indices d'abord.", "Recommandé"],
              ["sur_demande", "Sur demande", "Après au moins un indice."],
            ] as const
          ).map(([v, t, d, tag]) => (
            <Option key={v} on={a.solutionPolicy === v} t={t} d={d} tag={tag} onClick={() => (set("solutionPolicy", v), next())} />
          ))}
        </div>
      ),
    },
    {
      t: "Combien d'indices avant la solution\u00a0?",
      body: (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {([2, 3, 4] as const).map((v) => (
              <Option key={v} on={a.hintLevels === v} t={`${v} indices`} tag={v === 3 ? "Recommandé" : undefined} onClick={() => (set("hintLevels", v), next())} />
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-[14px] text-muted">
            {hintLadder(a.hintLevels).map((h, i) => (
              <span key={h} className="flex items-center gap-2">
                <span className="rounded-full border border-line-2 px-3 py-1">{h}</span>
                {i < a.hintLevels - 1 && <ArrowRight size={13} className="text-faint" />}
              </span>
            ))}
          </div>
        </>
      ),
    },
    {
      t: "Quand un élève tombe dans un piège\u00a0?",
      body: (
        <div className="grid gap-3 sm:grid-cols-3">
          {(
            [
              ["contre_exemple", "Contre-exemple", "Il lui fait tester son idée sur un cas qui la met en défaut.", "Recommandé"],
              ["signaler", "Il le signale", "Il nomme le piège et explique pourquoi."],
              ["laisser_finir", "Plus tard", "Il laisse finir, puis y revient dans la correction."],
            ] as const
          ).map(([v, t, d, tag]) => (
            <Option key={v} on={a.trapReaction === v} t={t} d={d} tag={tag} onClick={() => (set("trapReaction", v), next())} />
          ))}
        </div>
      ),
    },
    {
      t: "Comment parle-t-il à vos élèves\u00a0?",
      body: (
        <div className="grid gap-3 sm:grid-cols-2">
          <Option on={a.tone === "tu"} t="Il les tutoie" d="Plus proche, les élèves osent plus poser de questions." onClick={() => set("tone", "tu")} />
          <Option on={a.tone === "vous"} t="Il les vouvoie" d="Plus formel, comme en amphi." onClick={() => set("tone", "vous")} />
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center gap-2">
        {questions.map((_, i) => (
          <button key={i} onClick={() => setQ(i)} className={cx("h-1.5 cursor-pointer rounded-full transition-all", i === q ? "w-8 bg-accent" : i < q ? "w-4 bg-ink-2" : "w-4 bg-line-2")} aria-label={`Question ${i + 1}`} />
        ))}
        <span className="ml-2 text-[13px] text-muted">
          Question {q + 1} sur {questions.length}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28 }} className="mt-8">
          <Title>{questions[q].t}</Title>
          <div className="mt-10">{questions[q].body}</div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- 4. Votre tuteur ---------- */

function StepTutor({ a }: { a: OnboardingAnswers }) {
  const [testing, setTesting] = useState(false);
  const skill = useMemo(() => buildSkill(a), [a]);
  const file = useMemo(() => buildSkillFile({ slug: slugify(a.courseName), name: a.courseName, level: a.level, teacher_name: a.teacherName }, skill.prompt, [], 1), [a, skill]);
  const summary = [
    `Fait chercher l'élève avant toute aide, sur ${a.notions.filter((n) => n.enabled).length} notions.`,
    `Donne jusqu'à ${a.hintLevels} indices, jamais le corrigé d'emblée.`,
    `Surveille ${a.traps.filter((t) => t.enabled).length} pièges d'examen.`,
    `Utilise vos notations, et ${a.tone === "tu" ? "tutoie" : "vouvoie"} vos élèves.`,
  ];
  return (
    <div>
      <Title>Voici votre tuteur.</Title>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <ul className="space-y-4">
            {summary.map((s, i) => (
              <motion.li key={s} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.12 }} className="flex gap-3 text-[17px] leading-snug">
                <Check size={19} className="mt-0.5 shrink-0 text-accent" /> {s}
              </motion.li>
            ))}
          </ul>
          {!testing ? (
            <Button variant="outline" size="lg" className="mt-10" onClick={() => setTesting(true)}>
              L&apos;essayer comme un élève
            </Button>
          ) : (
            <div className="mt-10 overflow-hidden rounded-2xl border border-line">
              <div className="border-b border-line px-5 py-3 text-[14px]">
                <span className="text-muted">Test · </span>
                {EXERCISES[0].ref} — {EXERCISES[0].title}
              </div>
              <div className="whitespace-pre-wrap border-b border-line px-5 py-3 text-[13.5px] leading-relaxed text-ink-2">{EXERCISES[0].statement}</div>
              <TutorChat exercise={EXERCISES[0]} hintLevels={a.hintLevels} solutionPolicy={a.solutionPolicy} compact />
            </div>
          )}
        </div>
        <div className="overflow-hidden rounded-2xl border border-line bg-card">
          <div className="border-b border-line px-5 py-3 text-[14px] text-muted">SKILL.md · le fichier que vos élèves importeront</div>
          <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap px-5 py-4 font-mono text-[12px] leading-relaxed text-ink-2">{file}</pre>
        </div>
      </div>
    </div>
  );
}

/* ---------- 5. Partage ---------- */

function StepShare({ a, published, setPublished }: { a: OnboardingAnswers; published: string | null; setPublished: (s: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const skill = useMemo(() => buildSkill(a), [a]);

  async function publish() {
    setBusy(true);
    const slug = `${slugify(a.courseName)}-${Math.random().toString(36).slice(2, 6)}`;
    if (supabase) {
      const { data } = await supabase
        .from("courses")
        .insert({ slug, name: a.courseName, level: a.level, institution: a.institution, teacher_name: a.teacherName, exam_date: a.examDate || null, settings: a })
        .select("id")
        .single();
      if (data) {
        await supabase.from("tutor_versions").insert({ course_id: data.id, version: 1, system_prompt: skill.prompt, changelog: "Création du skill" });
        if (a.files.length) await supabase.from("materials").insert(a.files.map((f) => ({ course_id: data.id, kind: f.kind, filename: f.name })));
      }
    }
    setPublished(slug);
    setBusy(false);
  }

  if (!published)
    return (
      <div>
        <Title sub="Vos élèves recevront un fichier à importer dans Claude, et un connecteur qui vous remonte leurs difficultés, avec leur accord.">Prêt à publier.</Title>
        <Button variant="warm" size="lg" className="mt-10 h-14 px-8 text-[16px] font-semibold" onClick={publish} disabled={busy}>
          {busy && <Loader2 size={17} className="animate-spin" />} Publier mon tuteur
        </Button>
      </div>
    );

  return (
    <div>
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} className="grid h-14 w-14 place-items-center rounded-full bg-accent text-paper">
        <Check size={26} strokeWidth={3} />
      </motion.div>
      <div className="mt-8">
        <Title sub="Envoyez ces deux choses à vos élèves, par Moodle ou par e-mail.">Votre tuteur est prêt.</Title>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line p-6">
          <div className="text-[13px] text-accent">1 · Le skill</div>
          <div className="mt-2 text-[17px]">À importer dans Claude</div>
          <div className="mt-1 text-[14px] text-muted">Paramètres → Capacités → Skills → Importer</div>
          <ButtonLink href={`/api/skill/${published}`} variant="outline" className="mt-5">
            <Download size={15} /> Télécharger le .zip
          </ButtonLink>
        </div>
        <div className="rounded-2xl border border-line p-6">
          <div className="flex items-center gap-1.5 text-[13px] text-accent">
            <Plug size={13} /> 2 · Le connecteur Boucle
          </div>
          <div className="mt-2 text-[17px]">Pour voir leurs difficultés</div>
          <div className="mt-1 text-[14px] text-muted">Paramètres → Connecteurs → Ajouter un connecteur personnalisé</div>
          <div className="mt-5 flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-lg bg-card px-3 py-2.5 font-mono text-[13px]">{MCP_URL}</code>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(MCP_URL);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-line-2 text-muted hover:text-ink"
              aria-label="Copier"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
        </div>
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href={`/prof/${published}`} size="lg" variant="warm" className="font-semibold">
          Ouvrir mon tableau de bord <ArrowRight size={16} />
        </ButtonLink>
        <ButtonLink href="/prof/demo" size="lg" variant="outline">
          Voir un tableau de bord rempli
        </ButtonLink>
      </div>
    </div>
  );
}
