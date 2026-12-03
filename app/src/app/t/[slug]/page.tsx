"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2, Lock, ShieldCheck, Flag, BookOpen, Sparkles, Share2 } from "lucide-react";
import { supabase, type Course } from "@/lib/supabase";
import { EXERCISES, type Exercise, notionName, typeLabel, typeColor, resolutionLabel } from "@/lib/course-content";
import { finalResolution, type FoundCard } from "@/lib/tutor-engine";
import TutorChat, { type ChatSnapshot } from "@/components/TutorChat";
import { Logo, Button, Card, Badge, cx } from "@/components/ui";

type Settings = { hintLevels?: number; solutionPolicy?: string; gradedExercises?: string[]; shareSessions?: boolean };
type HistoryItem = { ref: string; resolution: string; cards: { description: string; type: string }[]; at: string };

function pseudo() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "Élève " + Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function StudentPage() {
  const { slug } = useParams<{ slug: string }>();
  const [course, setCourse] = useState<Course | null | undefined>(undefined);
  const [me, setMe] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [ex, setEx] = useState<Exercise | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [version, setVersion] = useState(1);
  const snap = useRef<ChatSnapshot | null>(null);
  const startedAt = useRef<string>(new Date().toISOString());

  useEffect(() => {
    try {
      let p = localStorage.getItem("boucle-pseudo");
      if (!p) {
        p = pseudo();
        localStorage.setItem("boucle-pseudo", p);
      }
      setMe(p);
      setHistory(JSON.parse(localStorage.getItem(`boucle-history-${slug}`) ?? "[]"));
    } catch {
      setMe(pseudo());
    }
    if (!supabase) {
      setCourse(slug === "demo" ? ({ id: "", slug, name: "Algorithmique et complexité", level: "Licence 2", teacher_name: "Mme Martin" } as Course) : null);
      return;
    }
    supabase
      .from("courses")
      .select("*")
      .eq("slug", slug)
      .maybeSingle()
      .then(({ data }) => {
        setCourse(data ?? null);
        if (data)
          supabase!
            .from("tutor_versions")
            .select("version")
            .eq("course_id", data.id)
            .order("version", { ascending: false })
            .limit(1)
            .then(({ data: v }) => v?.[0] && setVersion(v[0].version));
      });
  }, [slug]);

  const settings = (course?.settings ?? {}) as Settings;
  const graded = settings.gradedExercises ?? [];

  if (course === undefined)
    return (
      <div className="grid min-h-screen place-items-center text-muted">
        <Loader2 className="animate-spin" />
      </div>
    );
  if (course === null)
    return (
      <div className="grid min-h-screen place-items-center px-5 text-center">
        <div>
          <div className="font-serif text-3xl">Lien invalide</div>
          <p className="mt-2 text-muted">Demande à ton enseignant le lien de son tuteur.</p>
        </div>
      </div>
    );

  return (
    <div className="flex h-dvh flex-col">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-4">
            <Logo className="text-lg" />
            <span className="hidden h-5 w-px bg-line-2 sm:block" />
            <div className="hidden min-w-0 sm:block">
              <div className="truncate text-[13.5px] font-medium leading-tight">{course.name}</div>
              <div className="text-[11.5px] text-muted">Tuteur réglé par {course.teacher_name || "ton enseignant"}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge>{me}</Badge>
            {ex && (
              <Button size="sm" variant="primary" onClick={() => setFinishing(true)}>
                <Flag size={13} /> Terminer
              </Button>
            )}
          </div>
        </div>
      </header>

      {!ex ? (
        <Home
          course={course}
          history={history}
          graded={graded}
          onPick={(e) => {
            startedAt.current = new Date().toISOString();
            setEx(e);
          }}
        />
      ) : (
        <div className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 md:grid-cols-[minmax(300px,400px)_1fr]">
          <aside className="hidden overflow-y-auto border-r border-line p-6 md:block">
            <button onClick={() => setEx(null)} className="flex cursor-pointer items-center gap-1.5 text-[13px] text-muted hover:text-ink">
              <ArrowLeft size={14} /> Changer d&apos;exercice
            </button>
            <div className="mt-5 flex items-center gap-2">
              <Badge tone="accent">{ex.ref}</Badge>
              <span className="text-[12.5px] text-muted">{notionName(ex.notion)}</span>
            </div>
            <h1 className="mt-3 font-serif text-3xl">{ex.title}</h1>
            <div className="mt-5 whitespace-pre-wrap text-[14.5px] leading-relaxed text-ink-2">{ex.statement}</div>
            <div className="mt-8 rounded-xl bg-card p-4 text-[12.5px] leading-relaxed text-muted ring-1 ring-line">
              <div className="mb-1 flex items-center gap-1.5 font-medium text-ink-2">
                <ShieldCheck size={14} /> Comment ça marche
              </div>
              Le tuteur ne te donne pas la réponse : il t&apos;aide à la trouver. Tu peux demander jusqu&apos;à {Math.min(settings.hintLevels ?? 3, 3)} indices. Ton enseignant ne lit pas cette conversation, sauf si tu choisis de la partager à la fin.
            </div>
          </aside>
          <div className="flex min-h-0 flex-col">
            <div className="border-b border-line bg-paper/60 px-4 py-3 md:hidden">
              <div className="flex items-center gap-2">
                <Badge tone="accent">{ex.ref}</Badge>
                <span className="text-[13px] font-medium">{ex.title}</span>
              </div>
              <details className="mt-1 text-[13px] text-ink-2">
                <summary className="cursor-pointer text-muted">Énoncé</summary>
                <div className="mt-2 whitespace-pre-wrap">{ex.statement}</div>
              </details>
            </div>
            <div className="min-h-0 flex-1">
              <TutorChat
                exercise={ex}
                hintLevels={settings.hintLevels ?? 3}
                solutionPolicy={settings.solutionPolicy ?? "apres_indices"}
                onChange={(s) => (snap.current = s)}
              />
            </div>
          </div>
        </div>
      )}

      {finishing && ex && snap.current && (
        <Finish
          course={course}
          me={me}
          version={version}
          snapshot={snap.current}
          startedAt={startedAt.current}
          canShare={settings.shareSessions !== false}
          onCancel={() => setFinishing(false)}
          onDone={(h) => {
            const next = [h, ...history].slice(0, 30);
            setHistory(next);
            try {
              localStorage.setItem(`boucle-history-${slug}`, JSON.stringify(next));
            } catch {}
            setFinishing(false);
            setEx(null);
          }}
        />
      )}
    </div>
  );
}

function Home({ course, history, graded, onPick }: { course: Course; history: HistoryItem[]; graded: string[]; onPick: (e: Exercise) => void }) {
  const counts = new Map<string, { n: number; type: string }>();
  history.forEach((h) => h.cards.forEach((c) => counts.set(c.description, { n: (counts.get(c.description)?.n ?? 0) + 1, type: c.type })));
  const traps = [...counts.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 3);
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl px-5 py-12">
        <Badge tone="accent">
          <BookOpen size={12} /> {course.level}
        </Badge>
        <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight md:text-5xl">Sur quoi tu travailles aujourd&apos;hui ?</h1>
        <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-2">
          Choisis un exercice du TD. Le tuteur connaît le cours de {course.teacher_name || "ton enseignant"}, ses notations et les pièges de l&apos;examen. Il ne te donnera pas la réponse, mais il t&apos;aidera à la trouver.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {EXERCISES.map((e) => {
            const locked = graded.includes(e.ref);
            const done = history.find((h) => h.ref === e.ref);
            return (
              <button
                key={e.ref}
                disabled={locked}
                onClick={() => onPick(e)}
                className="group flex cursor-pointer flex-col rounded-2xl border border-line bg-card p-5 text-left transition-all hover:-translate-y-0.5 hover:border-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                <div className="flex items-center justify-between">
                  <Badge>{e.ref}</Badge>
                  {locked ? (
                    <span className="flex items-center gap-1 text-[12px] text-muted">
                      <Lock size={12} /> Noté
                    </span>
                  ) : done ? (
                    <span className="flex items-center gap-1 text-[12px] text-accent">
                      <Check size={12} /> Déjà fait
                    </span>
                  ) : null}
                </div>
                <div className="mt-4 font-serif text-xl">{e.title}</div>
                <div className="mt-1 text-[13px] text-muted">{notionName(e.notion)}</div>
                <div className="mt-5 flex items-center gap-1 text-[13px] font-medium text-accent">
                  Commencer <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-[1.2fr_1fr]">
          <Card className="p-6">
            <div className="flex items-center gap-2 font-serif text-xl">
              <Sparkles size={17} className="text-gold" /> Ton profil
            </div>
            {history.length === 0 ? (
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                Après chaque séance, tu retrouveras ici tes pièges récurrents. C&apos;est pour toi : ton enseignant ne voit pas ce profil.
              </p>
            ) : (
              <>
                <div className="mt-2 text-[13px] text-muted">
                  {history.length} séance{history.length > 1 ? "s" : ""} · dernière : {resolutionLabel(history[0].resolution).toLowerCase()}
                </div>
                {traps.length ? (
                  <ul className="mt-4 space-y-2.5">
                    {traps.map(([d, v]) => (
                      <li key={d} className="flex gap-2.5 text-[14px] leading-snug">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: typeColor(v.type) }} />
                        <span>
                          {d} <span className="text-muted">{v.n > 1 ? `(×${v.n})` : ""}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-[14px] text-muted">Aucun piège repéré pour l&apos;instant. Continue !</p>
                )}
              </>
            )}
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-2 font-serif text-xl">
              <ShieldCheck size={17} className="text-accent" /> Ce que voit ton enseignant
            </div>
            <ul className="mt-4 space-y-2 text-[13.5px] leading-relaxed text-ink-2">
              <li>Des tendances de toute la classe, jamais ton nom.</li>
              <li>Des extraits anonymisés de difficultés fréquentes.</li>
              <li>Une séance complète, seulement si tu choisis de la partager.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Finish({
  course,
  me,
  version,
  snapshot,
  startedAt,
  canShare,
  onCancel,
  onDone,
}: {
  course: Course;
  me: string;
  version: number;
  snapshot: ChatSnapshot;
  startedAt: string;
  canShare: boolean;
  onCancel: () => void;
  onDone: (h: HistoryItem) => void;
}) {
  const [share, setShare] = useState(false);
  const [saving, setSaving] = useState(false);
  const resolution = finalResolution(snapshot.state);
  const cards: FoundCard[] = snapshot.state.cards;
  const studentTurns = snapshot.messages.filter((m) => m.role === "student").length;

  async function save() {
    setSaving(true);
    if (supabase && course.id && studentTurns > 0) {
      const { data: s } = await supabase
        .from("sessions")
        .insert({
          course_id: course.id,
          tutor_version: version,
          student_pseudo: me,
          exercise_ref: snapshot.exercise.ref,
          source: "demo_live",
          shared_with_teacher: share,
          resolution,
          hints_used: snapshot.state.hints,
          started_at: startedAt,
          ended_at: new Date().toISOString(),
        })
        .select("id")
        .single();
      if (s) {
        if (cards.length)
          await supabase.from("difficulty_cards").insert(
            cards.map((c) => ({
              session_id: s.id,
              course_id: course.id,
              notion: c.notion,
              exercise_ref: c.exercise_ref,
              type: c.type,
              description: c.description,
              excerpt: c.excerpt,
              resolution,
              hints_used: snapshot.state.hints,
            }))
          );
        if (share)
          await supabase.from("messages").insert(
            snapshot.messages.map((m, i) => ({ session_id: s.id, role: m.role, content: m.content, created_at: new Date(Date.parse(startedAt) + i * 1000).toISOString() }))
          );
      }
    }
    setSaving(false);
    onDone({ ref: snapshot.exercise.ref, resolution, cards: cards.map((c) => ({ description: c.description, type: c.type })), at: new Date().toISOString() });
  }

  const good = resolution !== "non_resolu" && resolution !== "solution_complete";
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4" onClick={onCancel}>
      <div className="rise w-full max-w-lg rounded-3xl bg-paper p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className={cx("grid h-12 w-12 place-items-center rounded-2xl", good ? "bg-accent text-white" : "bg-gold-soft text-[#8a6118]")}>
          {good ? <Check size={24} /> : <Flag size={22} />}
        </div>
        <div className="mt-5 font-serif text-3xl">{good ? "Bien joué." : "Séance terminée."}</div>
        <div className="mt-1 text-[14px] text-muted">
          {snapshot.exercise.ref} · {resolutionLabel(resolution)} · {snapshot.state.hints} indice{snapshot.state.hints > 1 ? "s" : ""}
        </div>

        {cards.length > 0 && (
          <div className="mt-6">
            <div className="text-[13px] font-medium">Ce que tu retiens de tes erreurs</div>
            <ul className="mt-2.5 space-y-2">
              {cards.map((c, i) => (
                <li key={i} className="rounded-xl border border-line bg-white p-3 text-[13.5px] leading-snug">
                  <span className="text-[11.5px] font-medium" style={{ color: typeColor(c.type) }}>
                    {typeLabel(c.type)}
                  </span>
                  <div className="mt-0.5">{c.description}</div>
                </li>
              ))}
            </ul>
          </div>
        )}
        {!good && <p className="mt-5 text-[13.5px] leading-relaxed text-ink-2">Conseil : refais cet exercice demain, sans regarder. C&apos;est ce qui fixe la méthode.</p>}

        {canShare && (
          <button onClick={() => setShare(!share)} className="mt-6 flex w-full cursor-pointer items-start gap-3 rounded-xl border border-line-2 bg-white p-3.5 text-left">
            <span className={cx("mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border", share ? "border-accent bg-accent text-white" : "border-line-2")}>
              {share && <Check size={12} strokeWidth={3} />}
            </span>
            <div>
              <div className="flex items-center gap-1.5 text-[14px] font-medium">
                <Share2 size={13} /> Partager cette séance avec {course.teacher_name || "mon enseignant"}
              </div>
              <div className="text-[12.5px] text-muted">Optionnel. Sinon, seules des statistiques anonymes de la classe sont transmises.</div>
            </div>
          </button>
        )}

        <div className="mt-6 flex gap-2">
          <Button variant="warm" onClick={save} disabled={saving} className="flex-1">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} Terminer la séance
          </Button>
          <Button variant="ghost" onClick={onCancel}>
            Continuer
          </Button>
        </div>
      </div>
    </div>
  );
}
