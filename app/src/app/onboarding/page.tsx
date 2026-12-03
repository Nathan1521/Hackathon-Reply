"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Upload,
  Sparkles,
  X,
  Plus,
  Copy,
  ExternalLink,
  LayoutDashboard,
  FileSearch,
  ClipboardList,
  GitPullRequestArrow,
  Loader2,
  ChevronDown,
  Info,
  Lock,
} from "lucide-react";
import { Logo, Button, ButtonLink, Card, Badge, cx } from "@/components/ui";
import TutorChat from "@/components/TutorChat";
import { DEMO_NOTIONS, DEMO_TRAPS, DEMO_MANDATORY_STEPS, EXERCISES } from "@/lib/course-content";
import { type OnboardingAnswers, buildSkill, defaultAnswers, hintLadder, slugify } from "@/lib/skill";
import { supabase } from "@/lib/supabase";

const STEPS = [
  { t: "Votre cours", d: "2 min" },
  { t: "Vos documents", d: "3 min" },
  { t: "L'aide", d: "3 min" },
  { t: "La méthode", d: "4 min" },
  { t: "Le cadre", d: "2 min" },
  { t: "Votre tuteur", d: "5 min" },
  { t: "Publication", d: "1 min" },
];

const DEMO_FILES: OnboardingAnswers["files"] = [
  { name: "Cours_Algo_L2_chap1-5.pdf", kind: "cours", size: 2400000 },
  { name: "TD1_complexite.pdf", kind: "td", size: 180000 },
  { name: "TD3_gloutons.pdf", kind: "td", size: 210000 },
  { name: "TD4_prog_dynamique.pdf", kind: "td", size: 230000 },
  { name: "Corriges_TD1-TD5.pdf", kind: "corrige", size: 900000 },
  { name: "Partiel_2025.pdf", kind: "annale", size: 320000 },
];

const KIND_LABEL = { cours: "Cours", td: "TD", corrige: "Corrigé", annale: "Annale" } as const;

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

/* ---------- petits composants de formulaire ---------- */

function Question({ title, why, children }: { title: string; why: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line py-7 last:border-0">
      <div className="font-serif text-[21px] leading-snug">{title}</div>
      <div className="mt-1.5 flex items-start gap-1.5 text-[13.5px] leading-relaxed text-muted">
        <Info size={14} className="mt-[3px] shrink-0" />
        {why}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Choice<T extends string | number>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { v: T; t: string; d?: string; tag?: string }[];
}) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-3">
      {options.map((o) => (
        <button
          key={String(o.v)}
          onClick={() => onChange(o.v)}
          className={cx(
            "cursor-pointer rounded-xl border p-3.5 text-left transition-all",
            value === o.v ? "border-ink bg-white shadow-[0_0_0_1px_#1a1a17]" : "border-line bg-white/60 hover:border-line-2"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-medium">{o.t}</span>
            {value === o.v ? (
              <span className="grid h-4.5 w-4.5 place-items-center rounded-full bg-ink text-paper">
                <Check size={11} />
              </span>
            ) : o.tag ? (
              <span className="text-[11px] text-muted">{o.tag}</span>
            ) : null}
          </div>
          {o.d && <div className="mt-1 text-[12.5px] leading-snug text-muted">{o.d}</div>}
        </button>
      ))}
    </div>
  );
}

function CheckList({
  items,
  onToggle,
  onAdd,
  onRemove,
  addPlaceholder,
}: {
  items: { text: string; enabled: boolean }[];
  onToggle: (i: number) => void;
  onAdd?: (t: string) => void;
  onRemove?: (i: number) => void;
  addPlaceholder?: string;
}) {
  const [draft, setDraft] = useState("");
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div
          key={i}
          className={cx(
            "group flex items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-colors",
            it.enabled ? "border-line-2 bg-white" : "border-line bg-transparent text-muted"
          )}
        >
          <button
            onClick={() => onToggle(i)}
            aria-label="Activer"
            className={cx(
              "mt-0.5 grid h-[18px] w-[18px] shrink-0 cursor-pointer place-items-center rounded-[5px] border",
              it.enabled ? "border-accent bg-accent text-white" : "border-line-2 bg-white"
            )}
          >
            {it.enabled && <Check size={12} strokeWidth={3} />}
          </button>
          <span className="flex-1 text-[14px] leading-snug">{it.text}</span>
          {onRemove && (
            <button onClick={() => onRemove(i)} className="cursor-pointer text-faint opacity-0 hover:text-ink group-hover:opacity-100" aria-label="Supprimer">
              <X size={15} />
            </button>
          )}
        </div>
      ))}
      {onAdd && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.trim()) {
              onAdd(draft.trim());
              setDraft("");
            }
          }}
          className="flex gap-2"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={addPlaceholder}
            className="h-10 flex-1 rounded-xl border border-dashed border-line-2 bg-transparent px-3.5 text-[14px] outline-none focus:border-ink focus:bg-white"
          />
          <Button variant="outline" size="md" type="submit" disabled={!draft.trim()}>
            <Plus size={15} /> Ajouter
          </Button>
        </form>
      )}
    </div>
  );
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium text-ink-2">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1 block text-[12px] text-muted">{hint}</span>}
    </label>
  );
}

const inputCls = "h-11 w-full rounded-xl border border-line-2 bg-white px-3.5 text-[15px] outline-none focus:border-ink";

/* ---------- page ---------- */

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<OnboardingAnswers>(emptyAnswers);
  const [analysis, setAnalysis] = useState<"idle" | "running" | "done">("idle");
  const [analysisStep, setAnalysisStep] = useState(0);
  const [published, setPublished] = useState<{ slug: string; saved: boolean } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("boucle-onboarding");
      if (raw) {
        const s = JSON.parse(raw);
        if (s.a) setA(s.a);
        if (typeof s.step === "number") setStep(s.step);
        if (s.analysis) setAnalysis(s.analysis === "running" ? "idle" : s.analysis);
        if (s.published) setPublished(s.published);
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("boucle-onboarding", JSON.stringify({ a, step, analysis, published }));
    } catch {}
  }, [a, step, analysis, published, loaded]);

  const set = <K extends keyof OnboardingAnswers>(k: K, v: OnboardingAnswers[K]) => setA((p) => ({ ...p, [k]: v }));
  const skill = useMemo(() => buildSkill(a), [a]);

  function go(n: number) {
    setStep(n);
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function fillDemo() {
    setA((p) => ({
      ...p,
      courseName: p.courseName || "Algorithmique et complexité",
      level: p.level || "Licence 2",
      institution: p.institution || "Université Paris-Saclay",
      teacherName: p.teacherName || "Mme Martin",
      studentCount: p.studentCount || "120",
      examDate: p.examDate || new Date(Date.now() + 18 * 86400000).toISOString().slice(0, 10),
    }));
  }

  function runAnalysis() {
    setAnalysis("running");
    setAnalysisStep(0);
    [1, 2, 3, 4].forEach((k) => setTimeout(() => setAnalysisStep(k), k * 650));
    setTimeout(() => {
      setA((p) => ({
        ...p,
        notions: DEMO_NOTIONS.map((n) => ({ id: n.id, name: n.name, td: n.td, enabled: true })),
        traps: DEMO_TRAPS.map((t) => ({ text: t, enabled: true })),
      }));
      setAnalysis("done");
    }, 2900);
  }

  async function publish() {
    setPublishing(true);
    const slug = `${slugify(a.courseName)}-${Math.random().toString(36).slice(2, 6)}`;
    let saved = false;
    if (supabase) {
      const { data, error } = await supabase
        .from("courses")
        .insert({
          slug,
          name: a.courseName,
          level: a.level,
          institution: a.institution,
          teacher_name: a.teacherName,
          exam_date: a.examDate || null,
          settings: a,
        })
        .select("id")
        .single();
      if (!error && data) {
        await supabase.from("tutor_versions").insert({ course_id: data.id, version: 1, system_prompt: skill.prompt, changelog: "Création du skill" });
        if (a.files.length) await supabase.from("materials").insert(a.files.map((f) => ({ course_id: data.id, kind: f.kind, filename: f.name })));
        saved = true;
      }
    }
    setPublished({ slug, saved });
    setPublishing(false);
  }

  const canNext = [
    a.courseName.trim().length > 2 && a.level.trim().length > 0,
    a.files.length > 0 && analysis === "done" && a.notions.some((n) => n.enabled),
    true,
    true,
    true,
    true,
    true,
  ][step];

  return (
    <div className="flex min-h-screen flex-col" ref={topRef}>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          <div className="hidden text-[13px] text-muted sm:block">
            Création du tuteur · étape {step + 1} sur {STEPS.length}
          </div>
          <Link href="/" className="text-[13px] text-muted hover:text-ink">
            Quitter
          </Link>
        </div>
        <div className="h-[3px] bg-line">
          <div className="h-full bg-accent transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-5 py-10 md:grid-cols-[220px_1fr]">
        <aside className="hidden md:block">
          <ol className="sticky top-28 space-y-1">
            {STEPS.map((s, i) => (
              <li key={s.t}>
                <button
                  disabled={i > step && !published}
                  onClick={() => go(i)}
                  className={cx(
                    "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] disabled:cursor-default",
                    i === step ? "bg-card font-medium shadow-[0_0_0_1px_#e5e2d9]" : "text-muted"
                  )}
                >
                  <span
                    className={cx(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px]",
                      i < step ? "bg-accent text-white" : i === step ? "bg-ink text-paper" : "border border-line-2"
                    )}
                  >
                    {i < step ? <Check size={13} /> : i + 1}
                  </span>
                  <span className="flex-1">{s.t}</span>
                  <span className="text-[11px] text-faint">{s.d}</span>
                </button>
              </li>
            ))}
          </ol>
        </aside>

        <main key={step} className="rise min-w-0">
          {/* ---------------- 1. Le cours ---------------- */}
          {step === 0 && (
            <section>
              <Badge tone="accent">Bienvenue</Badge>
              <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight">Créons le tuteur de votre matière.</h1>
              <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-2">
                Environ 20 minutes. Vous déposez vos documents, vous répondez à quelques questions de pédagogie, vous testez le tuteur comme un élève, puis vous le publiez. Rien n&apos;est envoyé à vos élèves avant votre validation.
              </p>
              <Card className="mt-8 p-6 md:p-8">
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="Nom du cours">
                    <input className={inputCls} value={a.courseName} onChange={(e) => set("courseName", e.target.value)} placeholder="Ex. Algorithmique et complexité" />
                  </Field>
                  <Field label="Niveau">
                    <select className={inputCls} value={a.level} onChange={(e) => set("level", e.target.value)}>
                      <option value="">Choisir…</option>
                      {["Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2", "Classe préparatoire", "École d'ingénieurs", "BUT / BTS"].map((l) => (
                        <option key={l}>{l}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Établissement">
                    <input className={inputCls} value={a.institution} onChange={(e) => set("institution", e.target.value)} placeholder="Ex. Université Paris-Saclay" />
                  </Field>
                  <Field label="Votre nom, tel qu'il apparaîtra aux élèves">
                    <input className={inputCls} value={a.teacherName} onChange={(e) => set("teacherName", e.target.value)} placeholder="Ex. Mme Martin" />
                  </Field>
                  <Field label="Nombre d'élèves" hint="Pour calibrer les seuils d'anonymat du tableau de bord.">
                    <input className={inputCls} inputMode="numeric" value={a.studentCount} onChange={(e) => set("studentCount", e.target.value)} placeholder="Ex. 120" />
                  </Field>
                  <Field label="Date du prochain examen" hint="Le rapport hebdomadaire affichera le compte à rebours.">
                    <input type="date" className={inputCls} value={a.examDate} onChange={(e) => set("examDate", e.target.value)} />
                  </Field>
                </div>
                <button onClick={fillDemo} className="mt-6 cursor-pointer text-[13px] font-medium text-accent hover:underline">
                  Remplir avec l&apos;exemple de démo
                </button>
              </Card>
            </section>
          )}

          {/* ---------------- 2. Documents ---------------- */}
          {step === 1 && (
            <section>
              <h1 className="font-serif text-4xl leading-tight tracking-tight">Déposez vos documents.</h1>
              <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-2">
                Cours, feuilles de TD, corrigés, annales. Les corrigés restent confidentiels : le tuteur s&apos;en sert pour vérifier les réponses, jamais pour les montrer.
              </p>

              <Card className="mt-8 p-6 md:p-8">
                <label
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const fs = Array.from(e.dataTransfer.files).map((f) => ({ name: f.name, kind: guessKind(f.name), size: f.size }));
                    set("files", [...a.files, ...fs]);
                    setAnalysis("idle");
                  }}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line-2 bg-paper/60 px-6 py-12 text-center hover:border-accent hover:bg-accent-soft/30"
                >
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-white text-accent shadow-sm">
                    <Upload size={20} />
                  </div>
                  <div className="mt-4 font-medium">Glissez vos fichiers ici, ou cliquez pour parcourir</div>
                  <div className="mt-1 text-[13px] text-muted">PDF, Word, LaTeX, Markdown, images de copies scannées</div>
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const fs = Array.from(e.target.files ?? []).map((f) => ({ name: f.name, kind: guessKind(f.name), size: f.size }));
                      set("files", [...a.files, ...fs]);
                      setAnalysis("idle");
                    }}
                  />
                </label>
                {a.files.length === 0 && (
                  <button
                    onClick={() => {
                      set("files", DEMO_FILES);
                      setAnalysis("idle");
                    }}
                    className="mt-4 cursor-pointer text-[13px] font-medium text-accent hover:underline"
                  >
                    Pas de fichiers sous la main ? Utiliser le pack de démo (Algorithmique L2)
                  </button>
                )}

                {a.files.length > 0 && (
                  <div className="mt-6 divide-y divide-line rounded-xl border border-line">
                    {a.files.map((f, i) => (
                      <div key={i} className="flex items-center gap-3 px-4 py-2.5 text-[14px]">
                        <FileText size={16} className="text-muted" />
                        <span className="flex-1 truncate">{f.name}</span>
                        <select
                          value={f.kind}
                          onChange={(e) => {
                            const files = [...a.files];
                            files[i] = { ...f, kind: e.target.value as typeof f.kind };
                            set("files", files);
                          }}
                          className="rounded-lg border border-line bg-white px-2 py-1 text-[12.5px]"
                        >
                          {Object.entries(KIND_LABEL).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                        <span className="w-16 text-right text-[12px] text-faint">{(f.size / 1e6).toFixed(1)} Mo</span>
                        <button
                          onClick={() => {
                            set("files", a.files.filter((_, j) => j !== i));
                            setAnalysis("idle");
                          }}
                          className="cursor-pointer text-faint hover:text-ink"
                          aria-label="Retirer"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {a.files.length > 0 && analysis === "idle" && (
                  <Button className="mt-6" variant="warm" onClick={runAnalysis}>
                    <Sparkles size={16} /> Analyser mes documents
                  </Button>
                )}

                {analysis === "running" && (
                  <div className="mt-6 space-y-2.5 rounded-xl bg-paper p-5">
                    {["Lecture des fichiers", "Repérage des notions et de leur ordre", "Extraction des méthodes types", "Recherche des pièges dans les corrigés et annales"].map((l, i) => (
                      <div key={l} className={cx("flex items-center gap-2.5 text-[14px]", i > analysisStep && "text-faint")}>
                        {i < analysisStep ? (
                          <Check size={16} className="text-accent" />
                        ) : i === analysisStep ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <span className="h-4 w-4 rounded-full border border-line-2" />
                        )}
                        {l}
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {analysis === "done" && (
                <div className="rise mt-6 grid gap-6 lg:grid-cols-2">
                  <Card className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="font-serif text-xl">Notions repérées</div>
                      <Badge tone="accent">{a.notions.filter((n) => n.enabled).length} retenues</Badge>
                    </div>
                    <p className="mt-1 text-[13px] text-muted">Décochez ce qui n&apos;est pas au programme. Cliquez sur un nom pour le corriger.</p>
                    <div className="mt-4 space-y-2">
                      {a.notions.map((n, i) => (
                        <div key={n.id} className={cx("flex items-center gap-3 rounded-xl border px-3 py-2", n.enabled ? "border-line-2 bg-white" : "border-line opacity-60")}>
                          <button
                            onClick={() => set("notions", a.notions.map((x, j) => (j === i ? { ...x, enabled: !x.enabled } : x)))}
                            className={cx(
                              "grid h-[18px] w-[18px] shrink-0 cursor-pointer place-items-center rounded-[5px] border",
                              n.enabled ? "border-accent bg-accent text-white" : "border-line-2"
                            )}
                            aria-label="Activer"
                          >
                            {n.enabled && <Check size={12} strokeWidth={3} />}
                          </button>
                          <input
                            value={n.name}
                            onChange={(e) => set("notions", a.notions.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                            className="flex-1 bg-transparent text-[14px] outline-none"
                          />
                          <span className="text-[12px] text-faint">{n.td}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 text-[12.5px] text-muted">
                      {EXERCISES.length * 6} exercices détectés dans {a.files.filter((f) => f.kind === "td").length || 1} feuille(s) de TD.
                    </div>
                  </Card>
                  <Card className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="font-serif text-xl">Pièges repérés</div>
                      <Badge tone="warn">dans vos corrigés et annales</Badge>
                    </div>
                    <p className="mt-1 text-[13px] text-muted">Le tuteur les surveillera pendant les séances. Ajoutez les vôtres.</p>
                    <div className="mt-4">
                      <CheckList
                        items={a.traps}
                        onToggle={(i) => set("traps", a.traps.map((x, j) => (j === i ? { ...x, enabled: !x.enabled } : x)))}
                        onRemove={(i) => set("traps", a.traps.filter((_, j) => j !== i))}
                        onAdd={(t) => set("traps", [...a.traps, { text: t, enabled: true }])}
                        addPlaceholder="Un autre piège que vous voyez chaque année…"
                      />
                    </div>
                  </Card>
                </div>
              )}
              {analysis === "done" && (
                <p className="mt-4 text-[12px] text-faint">
                  Démo : l&apos;extraction affichée est celle du pack Algorithmique L2. En production, elle est faite par l&apos;agent concepteur sur vos fichiers.
                </p>
              )}
            </section>
          )}

          {/* ---------------- 3. L'aide ---------------- */}
          {step === 2 && (
            <section>
              <h1 className="font-serif text-4xl leading-tight tracking-tight">Jusqu&apos;où le tuteur peut-il aider ?</h1>
              <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-2">
                C&apos;est le réglage qui fait la différence entre un tuteur qui fait apprendre et un outil qui fait les exercices à la place de l&apos;élève. Nos valeurs par défaut suivent la recherche.
              </p>
              <Card className="mt-8 px-6 md:px-8">
                <Question
                  title="L'élève peut-il obtenir la solution complète ?"
                  why="Le tuteur de Harvard ne donnait jamais la réponse d'emblée. L'effort de recherche est ce qui fait apprendre."
                >
                  <Choice
                    value={a.solutionPolicy}
                    onChange={(v) => set("solutionPolicy", v)}
                    options={[
                      { v: "jamais", t: "Jamais", d: "Le tuteur guide jusqu'au bout sans rédiger la solution." },
                      { v: "apres_indices", t: "Après effort", d: "Une tentative et tous les indices d'abord.", tag: "Recommandé" },
                      { v: "sur_demande", t: "Sur demande", d: "Après au moins un indice." },
                    ]}
                  />
                </Question>
                <Question title="Combien de niveaux d'indices ?" why="Chaque indice en dit un peu plus. Plus il y a de niveaux, plus l'élève fait lui-même le chemin.">
                  <Choice
                    value={a.hintLevels}
                    onChange={(v) => set("hintLevels", v)}
                    options={[
                      { v: 2, t: "2 niveaux", d: "Pour les exercices courts." },
                      { v: 3, t: "3 niveaux", d: "Le bon équilibre en TD.", tag: "Recommandé" },
                      { v: 4, t: "4 niveaux", d: "Pour les problèmes longs." },
                    ]}
                  />
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px]">
                    {hintLadder(a.hintLevels).map((h, i) => (
                      <span key={h} className="flex items-center gap-2">
                        <span className="rounded-full bg-gold-soft px-3 py-1 text-[#8a6118]">
                          {i + 1}. {h}
                        </span>
                        {i < a.hintLevels - 1 && <ArrowRight size={13} className="text-faint" />}
                      </span>
                    ))}
                  </div>
                </Question>
                <Question title="Quand le tuteur repère un piège, que fait-il ?" why="Laisser l'élève découvrir lui-même son erreur ancre mieux la correction, mais prend plus de temps.">
                  <Choice
                    value={a.trapReaction}
                    onChange={(v) => set("trapReaction", v)}
                    options={[
                      { v: "contre_exemple", t: "Contre-exemple", d: "Il fait tester l'idée sur un cas qui la met en défaut.", tag: "Recommandé" },
                      { v: "signaler", t: "Il le signale", d: "Il nomme le piège et explique pourquoi." },
                      { v: "laisser_finir", t: "Plus tard", d: "Il laisse finir, puis y revient dans la correction." },
                    ]}
                  />
                </Question>
              </Card>
            </section>
          )}

          {/* ---------------- 4. La méthode ---------------- */}
          {step === 3 && (
            <section>
              <h1 className="font-serif text-4xl leading-tight tracking-tight">Votre méthode, vos notations.</h1>
              <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-2">
                Ce que ChatGPT ne sait pas : comment vous voulez que ce soit rédigé le jour de l&apos;examen.
              </p>
              <Card className="mt-8 px-6 md:px-8">
                <Question
                  title="Quelles étapes ne doivent jamais être sautées ?"
                  why="Le tuteur refusera de valider une réponse qui saute ces étapes, même si le résultat est juste."
                >
                  <CheckList
                    items={a.mandatorySteps}
                    onToggle={(i) => set("mandatorySteps", a.mandatorySteps.map((x, j) => (j === i ? { ...x, enabled: !x.enabled } : x)))}
                    onRemove={(i) => set("mandatorySteps", a.mandatorySteps.filter((_, j) => j !== i))}
                    onAdd={(t) => set("mandatorySteps", [...a.mandatorySteps, { text: t, enabled: true }])}
                    addPlaceholder="Ex. Toujours conclure par une phrase en français"
                  />
                </Question>
                <Question title="Quelles notations et quel vocabulaire imposer ?" why="Le tuteur les utilise et reprend l'élève s'il s'en écarte. Écrivez-les comme vous les diriez en amphi.">
                  <textarea
                    value={a.notations}
                    onChange={(e) => set("notations", e.target.value)}
                    rows={4}
                    className="w-full rounded-xl border border-line-2 bg-white p-3.5 text-[14.5px] leading-relaxed outline-none focus:border-ink"
                  />
                </Question>
                <Question title="Quel ton pour s'adresser aux élèves ?" why="Un détail qui compte : les élèves posent plus de questions à un tuteur qui leur ressemble.">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Choice
                      value={a.tone}
                      onChange={(v) => set("tone", v)}
                      options={[
                        { v: "tu", t: "Tutoiement" },
                        { v: "vous", t: "Vouvoiement" },
                      ]}
                    />
                    <Choice
                      value={a.style}
                      onChange={(v) => set("style", v)}
                      options={[
                        { v: "concis", t: "Concis" },
                        { v: "detaille", t: "Détaillé" },
                      ]}
                    />
                  </div>
                </Question>
              </Card>
            </section>
          )}

          {/* ---------------- 5. Le cadre ---------------- */}
          {step === 4 && (
            <section>
              <h1 className="font-serif text-4xl leading-tight tracking-tight">Le cadre : notes et vie privée.</h1>
              <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-2">Deux réglages, et vous avez fini les questions.</p>
              <Card className="mt-8 px-6 md:px-8">
                <Question
                  title="Certains exercices sont-ils notés ?"
                  why="Sur un devoir noté, le tuteur n'aide pas sur le fond : il renvoie vers le cours et les exercices proches."
                >
                  <div className="flex flex-wrap gap-2">
                    {["DM1", "DM2", ...EXERCISES.map((e) => e.ref)].map((r) => {
                      const on = a.gradedExercises.includes(r);
                      return (
                        <button
                          key={r}
                          onClick={() => set("gradedExercises", on ? a.gradedExercises.filter((x) => x !== r) : [...a.gradedExercises, r])}
                          className={cx(
                            "cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px]",
                            on ? "border-warn bg-warn-soft text-warn" : "border-line-2 bg-white text-ink-2 hover:border-ink-2"
                          )}
                        >
                          {on && <Lock size={12} className="mr-1 inline" />}
                          {r}
                        </button>
                      );
                    })}
                  </div>
                </Question>
                <Question
                  title="Que voyez-vous des séances de vos élèves ?"
                  why="Par défaut, vous voyez des tendances de classe et des extraits anonymisés. Pour que les élèves osent se tromper, ils doivent savoir qu'ils ne sont pas surveillés."
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3 rounded-xl border border-line-2 bg-white p-3.5">
                      <span className="mt-0.5 grid h-[18px] w-[18px] place-items-center rounded-[5px] bg-accent text-white">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <div>
                        <div className="text-[14px] font-medium">Fiches erreurs et rapport agrégé</div>
                        <div className="text-[12.5px] text-muted">Toujours actif. Aucune statistique affichée en dessous de 5 élèves.</div>
                      </div>
                    </div>
                    {(
                      [
                        ["shareSessions", "Séances partagées volontairement", "L'élève peut choisir de vous montrer une séance en entier, par exemple pour vous poser une question."],
                        ["weeklyDigest", "Rapport hebdomadaire par e-mail", "Chaque lundi : les notions qui bloquent et ce qu'il faudrait reprendre en amphi."],
                      ] as const
                    ).map(([k, t, d]) => (
                      <button
                        key={k}
                        onClick={() => set(k, !a[k])}
                        className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-line-2 bg-white p-3.5 text-left"
                      >
                        <span
                          className={cx(
                            "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border",
                            a[k] ? "border-accent bg-accent text-white" : "border-line-2"
                          )}
                        >
                          {a[k] && <Check size={12} strokeWidth={3} />}
                        </span>
                        <div>
                          <div className="text-[14px] font-medium">{t}</div>
                          <div className="text-[12.5px] text-muted">{d}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </Question>
              </Card>
            </section>
          )}

          {/* ---------------- 6. Votre tuteur ---------------- */}
          {step === 5 && <SkillStep a={a} skill={skill} />}

          {/* ---------------- 7. Publication ---------------- */}
          {step === 6 && (
            <section>
              {!published ? (
                <>
                  <h1 className="font-serif text-4xl leading-tight tracking-tight">Prêt à publier.</h1>
                  <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-2">
                    Vos élèves recevront un lien. Vous pourrez modifier vos réglages à tout moment : chaque changement crée une nouvelle version du tuteur.
                  </p>
                  <Card className="mt-8 p-6 md:p-8">
                    <div className="grid gap-4 text-[14px] sm:grid-cols-2">
                      {[
                        ["Cours", `${a.courseName} · ${a.level}`],
                        ["Documents", `${a.files.length} fichiers, corrigés confidentiels`],
                        ["Notions", `${a.notions.filter((n) => n.enabled).length} notions, ${a.traps.filter((t) => t.enabled).length} pièges surveillés`],
                        ["Aide", `${a.hintLevels} niveaux d'indices · solution ${a.solutionPolicy === "jamais" ? "jamais" : a.solutionPolicy === "sur_demande" ? "sur demande" : "après effort"}`],
                      ].map(([k, v]) => (
                        <div key={k} className="rounded-xl bg-paper p-4">
                          <div className="text-[12px] text-muted">{k}</div>
                          <div className="mt-0.5 font-medium">{v}</div>
                        </div>
                      ))}
                    </div>
                    <Button size="lg" variant="warm" className="mt-7" onClick={publish} disabled={publishing}>
                      {publishing ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />} Publier le tuteur v1
                    </Button>
                  </Card>
                </>
              ) : (
                <Published a={a} slug={published.slug} saved={published.saved} />
              )}
            </section>
          )}

          {!(step === 6 && published) && (
            <div className="mt-10 flex items-center justify-between">
              <Button variant="ghost" onClick={() => go(Math.max(0, step - 1))} disabled={step === 0}>
                <ArrowLeft size={16} /> Retour
              </Button>
              {step < 6 && (
                <Button onClick={() => go(step + 1)} disabled={!canNext} size="lg">
                  {step === 4 ? "Générer mon tuteur" : step === 5 ? "Passer à la publication" : "Continuer"} <ArrowRight size={16} />
                </Button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function SkillStep({ a, skill }: { a: OnboardingAnswers; skill: ReturnType<typeof buildSkill> }) {
  const [open, setOpen] = useState<number | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [ex, setEx] = useState(EXERCISES[0]);
  const summary = [
    `Fait chercher l'élève avant toute aide, sur les ${a.notions.filter((n) => n.enabled).length} notions du cours « ${a.courseName || "votre cours"} ».`,
    `Donne jusqu'à ${a.hintLevels} indices : ${hintLadder(a.hintLevels).join(", ").toLowerCase()}.`,
    a.solutionPolicy === "jamais"
      ? "Ne rédige jamais la solution complète."
      : a.solutionPolicy === "apres_indices"
        ? "Montre la correction seulement après une tentative et tous les indices."
        : "Montre la correction sur demande, après un indice.",
    `Surveille ${a.traps.filter((t) => t.enabled).length} pièges d'examen et ${a.trapReaction === "contre_exemple" ? "les fait tester sur un contre-exemple" : a.trapReaction === "signaler" ? "les signale" : "y revient dans la correction"}.`,
    `Utilise vos notations et ${a.tone === "tu" ? "tutoie" : "vouvoie"} les élèves. Ne montre jamais vos corrigés.`,
  ];
  return (
    <section>
      <Badge tone="accent">
        <Sparkles size={12} /> Skill v1 généré
      </Badge>
      <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight">Voici votre tuteur. Testez-le comme un élève.</h1>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="font-serif text-xl">Ce que fera votre tuteur</div>
            <ul className="mt-4 space-y-2.5">
              {summary.map((s) => (
                <li key={s} className="flex gap-2.5 text-[14px] leading-snug text-ink-2">
                  <Check size={16} className="mt-0.5 shrink-0 text-accent" /> {s}
                </li>
              ))}
            </ul>
          </Card>
          <Card className="p-6">
            <div className="font-serif text-xl">Les 4 couches de votre skill</div>
            <p className="mt-1 text-[13px] text-muted">Un skill de matière, c&apos;est ce qui transforme n&apos;importe quel modèle d&apos;IA en tuteur de votre cours.</p>
            <div className="mt-4 space-y-2">
              {skill.layers.map((l) => (
                <div key={l.id} className="rounded-xl border border-line bg-white">
                  <button onClick={() => setOpen(open === l.id ? null : l.id)} className="flex w-full cursor-pointer items-center gap-3 p-3.5 text-left">
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-paper font-serif text-[14px]">{l.id}</span>
                    <span className="flex-1">
                      <span className="block text-[14px] font-medium">{l.title}</span>
                      <span className="block text-[12px] text-muted">{l.who}</span>
                    </span>
                    <ChevronDown size={16} className={cx("text-muted transition-transform", open === l.id && "rotate-180")} />
                  </button>
                  {open === l.id && <pre className="whitespace-pre-wrap border-t border-line px-4 py-3 font-mono text-[12px] leading-relaxed text-ink-2">{l.body}</pre>}
                </div>
              ))}
            </div>
            <button onClick={() => setShowPrompt(!showPrompt)} className="mt-4 cursor-pointer text-[13px] font-medium text-accent hover:underline">
              {showPrompt ? "Masquer" : "Voir"} le prompt complet envoyé au modèle
            </button>
            {showPrompt && (
              <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-ink p-4 font-mono text-[11.5px] leading-relaxed text-paper/85">{skill.prompt}</pre>
            )}
          </Card>
        </div>
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <div>
              <div className="text-[12px] text-muted">Mode élève · test</div>
              <div className="text-[14px] font-medium">{ex.ref} — {ex.title}</div>
            </div>
            <select
              value={ex.ref}
              onChange={(e) => setEx(EXERCISES.find((x) => x.ref === e.target.value)!)}
              className="rounded-lg border border-line bg-white px-2 py-1 text-[12.5px]"
            >
              {EXERCISES.map((x) => (
                <option key={x.ref} value={x.ref}>
                  {x.ref}
                </option>
              ))}
            </select>
          </div>
          <div className="border-b border-line bg-paper/60 px-5 py-3 text-[13px] leading-relaxed text-ink-2 whitespace-pre-wrap">{ex.statement}</div>
          <TutorChat exercise={ex} hintLevels={a.hintLevels} solutionPolicy={a.solutionPolicy} compact />
        </Card>
      </div>
    </section>
  );
}

function Published({ a, slug, saved }: { a: OnboardingAnswers; slug: string; saved: boolean }) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const link = `${origin}/t/${slug}`;
  return (
    <div>
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-white">
        <Check size={28} />
      </div>
      <h1 className="mt-6 font-serif text-4xl leading-tight tracking-tight">Votre tuteur est en ligne.</h1>
      <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-2">
        Partagez ce lien à vos élèves (Moodle, e-mail, QR code en amphi). Ils n&apos;ont besoin d&apos;aucun compte ni abonnement.
      </p>
      {!saved && <p className="mt-2 text-[13px] text-warn">Base de données indisponible : le tuteur fonctionne en mode local sur cet appareil.</p>}

      <Card className="mt-8 p-6">
        <div className="text-[12px] text-muted">Lien élève</div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <code className="flex-1 truncate rounded-xl bg-paper px-4 py-3 font-mono text-[14px]">{link}</code>
          <Button
            variant="outline"
            onClick={() => {
              navigator.clipboard?.writeText(link);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copié" : "Copier"}
          </Button>
          <ButtonLink href={`/t/${slug}`} variant="outline">
            <ExternalLink size={15} /> Ouvrir
          </ButtonLink>
        </div>
      </Card>

      <div className="mt-10">
        <div className="font-serif text-2xl">Votre tableau de bord, en 30 secondes</div>
        <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-ink-2">
          Dès que vos élèves l&apos;utilisent, chaque séance est analysée. Les premières tendances apparaissent à partir de 5 séances.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            { icon: LayoutDashboard, t: "Vue d'ensemble", d: "Les notions qui bloquent, les exercices à risque et ce qu'il faudrait reprendre en amphi." },
            { icon: FileSearch, t: "Fiches erreurs", d: "Chaque difficulté, classée par notion et par type (conceptuelle, méthode, prérequis, calcul), avec un extrait anonymisé." },
            { icon: ClipboardList, t: "Rapport de la semaine", d: "Une synthèse agrégée de toute la classe, imprimable, à lire en 3 minutes." },
            { icon: GitPullRequestArrow, t: "Correctifs", d: "Quand une erreur se répète, un correctif du tuteur vous est proposé. Vous acceptez, il passe en v2, et on mesure l'effet." },
          ].map((c) => (
            <Card key={c.t} className="p-5">
              <c.icon size={20} className="text-accent" />
              <div className="mt-3 font-medium">{c.t}</div>
              <div className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{c.d}</div>
            </Card>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={`/prof/${slug}`} size="lg">
            Ouvrir mon tableau de bord <ArrowRight size={16} />
          </ButtonLink>
          <ButtonLink href="/prof/demo" size="lg" variant="outline">
            Voir un tableau de bord rempli
          </ButtonLink>
        </div>
        <p className="mt-4 text-[12.5px] text-muted">{a.teacherName ? `${a.teacherName}, votre` : "Votre"} tableau de bord est vide tant qu&apos;aucun élève n&apos;a fait de séance : la démo montre à quoi il ressemblera après trois semaines.</p>
      </div>
    </div>
  );
}
