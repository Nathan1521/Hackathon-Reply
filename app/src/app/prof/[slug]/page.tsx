"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, ChevronDown, Copy, Download, Loader2, Plug, RefreshCw, RotateCcw, Sparkles, Users, FileWarning, BookOpen, LayoutGrid } from "lucide-react";
import { supabase, type Course, type Session, type DifficultyCard, type Patch, type TutorVersion } from "@/lib/supabase";
import { computeStats, pct } from "@/lib/stats";
import { ERROR_TYPES, typeLabel, typeColor, resolutionLabel } from "@/lib/course-content";
import { generateDemoData, DEMO_COURSE_ID, DEMO_PATCH } from "@/lib/seed-data";
import { MCP_URL } from "@/lib/skill-file";
import { Logo, Button, ButtonLink, Card, Badge, cx } from "@/components/ui";

type Data = { course: Course; sessions: Session[]; cards: DifficultyCard[]; patches: Patch[]; versions: TutorVersion[]; offline?: boolean };
type Stats = ReturnType<typeof computeStats>;

const TABS = [
  { id: "overview", t: "Vue d'ensemble", icon: LayoutGrid },
  { id: "errors", t: "Erreurs remontées", icon: FileWarning },
  { id: "students", t: "Élèves", icon: Users },
  { id: "skill", t: "Skill", icon: BookOpen },
] as const;
type TabId = (typeof TABS)[number]["id"];

function offlineDemo(): Data {
  const { sessions, cards } = generateDemoData();
  return {
    offline: true,
    course: {
      id: DEMO_COURSE_ID,
      slug: "demo",
      name: "Algorithmique et complexité",
      level: "Licence 2",
      institution: "Université Paris-Saclay",
      teacher_name: "Mme Martin",
      exam_date: null,
      settings: null,
      created_at: new Date().toISOString(),
    },
    sessions: sessions as Session[],
    cards: cards as unknown as DifficultyCard[],
    patches: [{ id: "p1", course_id: DEMO_COURSE_ID, from_version: 1, to_version: null, status: "propose", created_at: new Date().toISOString(), ...DEMO_PATCH }],
    versions: [{ id: "v1", course_id: DEMO_COURSE_ID, version: 1, system_prompt: "", changelog: "Création du skill", created_at: new Date().toISOString() }],
  };
}

async function load(slug: string): Promise<Data | null> {
  if (!supabase) return slug === "demo" ? offlineDemo() : null;
  const { data: course, error } = await supabase.from("courses").select("*").eq("slug", slug).maybeSingle();
  if (error) return slug === "demo" ? offlineDemo() : null;
  if (!course) return null;
  const [s, c, p, v] = await Promise.all([
    supabase.from("sessions").select("*").eq("course_id", course.id).order("started_at", { ascending: false }),
    supabase.from("difficulty_cards").select("*").eq("course_id", course.id).order("created_at", { ascending: false }),
    supabase.from("patches").select("*").eq("course_id", course.id).order("created_at", { ascending: false }),
    supabase.from("tutor_versions").select("*").eq("course_id", course.id).order("version", { ascending: false }),
  ]);
  return { course, sessions: s.data ?? [], cards: c.data ?? [], patches: p.data ?? [], versions: v.data ?? [] };
}

export default function Dashboard() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<Data | null | undefined>(undefined);
  const [tab, setTab] = useState<TabId>("overview");
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setData(await load(slug));
    setRefreshing(false);
  }, [slug]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    const t = setInterval(() => {
      if (document.visibilityState === "visible") load(slug).then((d) => d && setData(d));
    }, 5000);
    return () => clearInterval(t);
  }, [slug, refresh]);

  const stats = useMemo(() => (data ? computeStats(data.sessions, data.cards) : null), [data]);

  if (data === undefined)
    return (
      <div className="grid min-h-screen place-items-center text-muted">
        <Loader2 className="animate-spin" />
      </div>
    );
  if (data === null)
    return (
      <div className="grid min-h-screen place-items-center px-5 text-center">
        <div>
          <div className="font-serif text-3xl">Cours introuvable</div>
          <ButtonLink href="/prof/demo" className="mt-6">
            Voir le tableau de bord démo
          </ButtonLink>
        </div>
      </div>
    );

  const pending = data.patches.filter((p) => p.status === "propose").length;
  const empty = !stats || stats.real.length === 0;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-5">
            <Logo />
            <span className="hidden h-6 w-px bg-line-2 md:block" />
            <div className="hidden md:block">
              <div className="text-[14px] font-medium leading-tight">{data.course.name}</div>
              <div className="text-[12px] text-muted">
                {data.course.level} · {data.course.teacher_name}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={refresh} className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-muted hover:bg-white/5" aria-label="Actualiser">
              <RefreshCw size={15} className={cx(refreshing && "animate-spin")} />
            </button>
            <Button variant="warm" size="sm" className="h-9 px-4 font-semibold" onClick={() => setTab("skill")}>
              Partager aux élèves
            </Button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cx(
                "relative flex shrink-0 cursor-pointer items-center gap-2 px-3 py-3 text-[14px] transition-colors",
                tab === t.id ? "text-ink" : "text-muted hover:text-ink"
              )}
            >
              <t.icon size={15} /> {t.t}
              {t.id === "skill" && pending > 0 && <span className="h-2 w-2 rounded-full bg-gold" />}
              {tab === t.id && <motion.span layoutId="tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent" />}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            {tab === "skill" ? (
              <SkillTab data={data} stats={stats} onChange={refresh} />
            ) : empty ? (
              <EmptyState go={() => setTab("skill")} />
            ) : (
              <>
                {tab === "overview" && stats && <Overview stats={stats} pending={pending} go={setTab} />}
                {tab === "errors" && stats && <Errors cards={stats.realCards} sessions={stats.real} />}
                {tab === "students" && stats && <Students sessions={stats.real} cards={stats.realCards} />}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function EmptyState({ go }: { go: () => void }) {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <div className="font-serif text-3xl">Aucune remontée pour l&apos;instant</div>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">Partagez le skill à vos élèves. Leurs difficultés apparaîtront ici, en direct.</p>
      <Button variant="warm" size="lg" className="mt-8" onClick={go}>
        Partager le skill <ArrowRight size={16} />
      </Button>
    </div>
  );
}

/* ------------------------------ Vue d'ensemble ------------------------------ */

function Overview({ stats, pending, go }: { stats: Stats; pending: number; go: (t: TabId) => void }) {
  const max = Math.max(...stats.notions.map((n) => n.total), 1);
  return (
    <div className="space-y-6">
      {stats.alert && (
        <div className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-gold-soft p-6 md:flex-row md:items-center">
          <div className="flex-1">
            <div className="text-[13px] font-medium text-gold">À regarder cette semaine</div>
            <div className="mt-1 text-[17px] leading-snug">
              <b>{stats.alert.ex.conceptRate} %</b> des élèves bloquent sur <b>{stats.alert.ex.ref}</b> avec la même erreur : {stats.alert.top.desc.charAt(0).toLowerCase() + stats.alert.top.desc.slice(1)}.
            </div>
          </div>
          {pending > 0 && (
            <Button variant="primary" onClick={() => go("skill")}>
              Voir l&apos;amélioration proposée <ArrowRight size={15} />
            </Button>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          [String(stats.students), "élèves actifs"],
          [String(stats.realCards.length), "difficultés remontées"],
          [`${stats.solvedRate} %`, "exercices trouvés sans le corrigé"],
        ].map(([v, l]) => (
          <Card key={l} className="p-6">
            <div className="font-serif text-[40px] leading-none">{v}</div>
            <div className="mt-2 text-[14px] text-muted">{l}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-6">
          <div className="font-serif text-xl">Où ils bloquent</div>
          <div className="mt-2 flex flex-wrap gap-4">
            {ERROR_TYPES.map((t) => (
              <span key={t.id} className="flex items-center gap-1.5 text-[12.5px] text-muted">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.color }} />
                {t.short}
              </span>
            ))}
          </div>
          <div className="mt-6 space-y-5">
            {stats.notions.map((n, i) => (
              <div key={n.notion}>
                <div className="mb-2 flex justify-between text-[14px]">
                  <span>{n.notion}</span>
                  <span className="text-muted">{n.total}</span>
                </div>
                <motion.div
                  className="flex h-2.5 overflow-hidden rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(n.total / max) * 100}%` }}
                  transition={{ duration: 0.8, delay: i * 0.06, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {ERROR_TYPES.map((t) => (n.types[t.id] ? <div key={t.id} title={`${t.label} : ${n.types[t.id]}`} style={{ width: `${(n.types[t.id] / n.total) * 100}%`, background: t.color }} /> : null))}
                </motion.div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="font-serif text-xl">À reprendre en cours</div>
          <ol className="mt-5 space-y-5">
            {stats.top.slice(0, 3).map((t, i) => (
              <li key={t.desc} className="flex gap-4">
                <span className="font-serif text-2xl leading-none text-faint">{i + 1}</span>
                <div>
                  <div className="text-[15px] leading-snug">{t.desc}</div>
                  <div className="mt-1.5 text-[13px] text-muted">
                    {t.ex} · {t.n} élèves
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <button onClick={() => go("errors")} className="mt-6 cursor-pointer text-[14px] font-medium text-accent hover:underline">
            Voir toutes les erreurs →
          </button>
        </Card>
      </div>
    </div>
  );
}

/* ------------------------------ Erreurs remontées ------------------------------ */

function Errors({ cards, sessions }: { cards: DifficultyCard[]; sessions: Session[] }) {
  const [type, setType] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const source = useMemo(() => new Map(sessions.map((s) => [s.id, s])), [sessions]);
  const list = cards.filter((c) => !type || c.type === type);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-serif text-3xl">Erreurs remontées</div>
          <p className="mt-1 text-[14px] text-muted">Une fiche par difficulté, anonyme. Les plus récentes en haut.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[{ id: "", short: "Toutes", color: "" }, ...ERROR_TYPES].map((t) => (
            <button
              key={t.id}
              onClick={() => setType(t.id)}
              className={cx(
                "flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] transition-colors",
                type === t.id ? "border-ink text-ink" : "border-line-2 text-muted hover:text-ink"
              )}
            >
              {t.color && <span className="h-2 w-2 rounded-full" style={{ background: t.color }} />}
              {t.short}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-line">
        <AnimatePresence initial={false}>
          {list.slice(0, 80).map((c) => {
            const s = source.get(c.session_id);
            const live = s?.source === "claude";
            const fresh = now - new Date(c.created_at).getTime() < 3600_000;
            return (
              <motion.div key={c.id} layout initial={{ opacity: 0, backgroundColor: "rgba(184,176,232,0.15)" }} animate={{ opacity: 1, backgroundColor: "rgba(0,0,0,0)" }} transition={{ duration: 1.2 }} className="border-b border-line last:border-0">
                <button onClick={() => setOpen(open === c.id ? null : c.id)} className="flex w-full cursor-pointer items-start gap-4 px-5 py-4 text-left hover:bg-white/[0.02]">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: typeColor(c.type) }} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] leading-snug">{c.description}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
                      <span>{c.notion}</span>
                      {c.exercise_ref && <span>· {c.exercise_ref}</span>}
                      <span>· {typeLabel(c.type)}</span>
                      {live && <Badge tone="accent" className="ml-1">via Claude</Badge>}
                      {fresh && live && <Badge tone="gold">nouveau</Badge>}
                    </div>
                  </div>
                  <span className="shrink-0 text-[12.5px] text-faint">{new Date(c.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
                  <ChevronDown size={16} className={cx("mt-1 shrink-0 text-faint transition-transform", open === c.id && "rotate-180")} />
                </button>
                {open === c.id && (
                  <div className="space-y-2 px-5 pb-5 pl-[46px]">
                    {(c.excerpt ?? []).map((l, i) => (
                      <div key={i} className="rounded-lg bg-card px-3 py-2 text-[13.5px] italic text-ink-2">
                        « {l} »
                      </div>
                    ))}
                    <div className="text-[13px] text-muted">Issue : {resolutionLabel(c.resolution ?? "")}</div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ------------------------------ Élèves ------------------------------ */

function Students({ sessions, cards }: { sessions: Session[]; cards: DifficultyCard[] }) {
  const rows = useMemo(() => {
    const m = new Map<string, { pseudo: string; sessions: Session[]; cards: DifficultyCard[] }>();
    for (const s of sessions) {
      const r = m.get(s.student_pseudo) ?? { pseudo: s.student_pseudo, sessions: [], cards: [] };
      r.sessions.push(s);
      m.set(s.student_pseudo, r);
    }
    const by = new Map(sessions.map((s) => [s.id, s.student_pseudo]));
    for (const c of cards) m.get(by.get(c.session_id) ?? "")?.cards.push(c);
    return [...m.values()].sort((a, b) => b.cards.length - a.cards.length);
  }, [sessions, cards]);

  return (
    <div>
      <div className="font-serif text-3xl">Élèves</div>
      <p className="mt-1 text-[14px] text-muted">Pseudonymes uniquement. Vous voyez les tendances, pas les conversations.</p>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[640px] text-[14px]">
          <thead>
            <tr className="border-b border-line text-left text-[13px] text-muted">
              <th className="px-5 py-3 font-normal">Élève</th>
              <th className="px-3 py-3 text-right font-normal">Exercices</th>
              <th className="px-3 py-3 text-right font-normal">Trouvés sans corrigé</th>
              <th className="px-5 py-3 font-normal">Difficulté qui revient</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const solved = r.sessions.filter((s) => s.resolution && !["solution_complete", "non_resolu"].includes(s.resolution)).length;
              const counts = new Map<string, DifficultyCard[]>();
              r.cards.forEach((c) => counts.set(c.description ?? "", [...(counts.get(c.description ?? "") ?? []), c]));
              const rec = [...counts.values()].sort((a, b) => b.length - a.length)[0];
              return (
                <tr key={r.pseudo} className="border-b border-line last:border-0 hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 font-medium">{r.pseudo}</td>
                  <td className="px-3 py-3.5 text-right tabular-nums text-ink-2">{r.sessions.length}</td>
                  <td className="px-3 py-3.5 text-right tabular-nums text-ink-2">{pct(solved, r.sessions.length)} %</td>
                  <td className="px-5 py-3.5">
                    {rec && rec.length >= 2 ? (
                      <span className="flex items-center gap-2 text-ink-2">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: typeColor(rec[0].type) }} />
                        {rec[0].description} <span className="text-faint">×{rec.length}</span>
                      </span>
                    ) : (
                      <span className="text-faint">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------ Skill ------------------------------ */

function SkillTab({ data, stats, onChange }: { data: Data; stats: Stats | null; onChange: () => void }) {
  const [md, setMd] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const current = data.versions[0]?.version ?? 1;
  const proposed = data.patches.filter((p) => p.status === "propose");
  const accepted = data.patches.filter((p) => p.status === "accepte");
  const slug = data.course.slug;

  const fetchMd = useCallback(() => {
    fetch(`/api/skill/${slug}?md=1`, { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then(setMd)
      .catch(() => setMd("(Skill indisponible hors ligne)"));
  }, [slug]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(fetchMd, [fetchMd, current]);

  async function accept(p: Patch) {
    if (!supabase) return;
    setBusy(true);
    const prev = data.versions[0];
    await supabase.from("tutor_versions").insert({
      course_id: data.course.id,
      version: current + 1,
      system_prompt: prev?.system_prompt ?? "",
      changelog: `Règle ajoutée : ${p.notion}`,
    });
    await supabase.from("patches").update({ status: "accepte", to_version: current + 1 }).eq("id", p.id);
    setBusy(false);
    setJustAdded(true);
    onChange();
  }
  async function refuse(p: Patch) {
    if (!supabase) return;
    await supabase.from("patches").update({ status: "refuse" }).eq("id", p.id);
    onChange();
  }
  async function resetDemo() {
    if (!supabase) return;
    setBusy(true);
    await supabase.from("tutor_versions").delete().eq("course_id", data.course.id).gt("version", 1);
    await supabase.from("patches").update({ status: "propose", to_version: null }).eq("course_id", data.course.id);
    await supabase.from("sessions").delete().eq("course_id", data.course.id).in("source", ["demo_live", "claude"]);
    setBusy(false);
    setJustAdded(false);
    onChange();
  }

  const why = stats?.alert ? `${stats.alert.ex.conceptRate} % des élèves sur ${stats.alert.ex.ref} font la même erreur : ${stats.alert.top.desc.charAt(0).toLowerCase() + stats.alert.top.desc.slice(1)}.` : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
      <div className="min-w-0 space-y-6">
        {/* Amélioration proposée */}
        {proposed.map((p) => (
          <Card key={p.id} className="overflow-hidden border-gold/30">
            <div className="p-6">
              <div className="flex items-center gap-2 text-[13px] font-medium text-gold">
                <Sparkles size={15} /> Amélioration proposée
              </div>
              {why && <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{why}</p>}
              <div className="mt-4 rounded-xl border border-line-2 bg-paper p-4 text-[15px] leading-relaxed">
                <span className="text-accent">+ </span>
                {p.after_text}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-line px-6 py-4">
              <Button variant="warm" onClick={() => accept(p)} disabled={busy || !supabase}>
                {busy ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} Ajouter au skill
              </Button>
              <Button variant="ghost" onClick={() => refuse(p)} disabled={busy || !supabase}>
                Ignorer
              </Button>
            </div>
          </Card>
        ))}
        {justAdded && proposed.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-3 rounded-2xl border border-accent/30 bg-accent-soft p-5">
            <Check size={18} className="mt-0.5 shrink-0 text-accent" />
            <div className="text-[15px] leading-relaxed">
              Règle ajoutée. Vos élèves l&apos;ont dès leur prochaine séance : le connecteur la transmet à leur Claude, sans rien réinstaller.
            </div>
          </motion.div>
        )}

        {/* Le skill écrit */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <div>
              <div className="font-serif text-xl">SKILL.md</div>
              <div className="text-[13px] text-muted">Le tuteur que vos élèves importent · version {current}</div>
            </div>
            <ButtonLink href={`/api/skill/${slug}`} variant="outline" size="sm">
              <Download size={14} /> Télécharger
            </ButtonLink>
          </div>
          <SkillViewer md={md} rules={accepted.map((p) => p.after_text ?? "")} />
        </Card>
      </div>

      <div className="space-y-6">
        <ShareCard slug={slug} copied={copied} setCopied={setCopied} />

        <Card className="p-6">
          <div className="font-serif text-xl">Historique</div>
          <ol className="mt-4 space-y-4">
            {data.versions.map((v, i) => (
              <li key={v.id} className="flex gap-3">
                <span className={cx("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", i === 0 ? "bg-accent" : "bg-line-2")} />
                <div>
                  <div className="text-[14.5px]">
                    {v.changelog}
                    {i === 0 && <span className="text-accent"> · en ligne</span>}
                  </div>
                  <div className="text-[12.5px] text-muted">
                    Version {v.version} · {new Date(v.created_at).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          {slug === "demo" && (accepted.length > 0 || data.patches.some((p) => p.status === "refuse") || data.sessions.some((s) => s.source === "claude")) && (
            <button onClick={resetDemo} disabled={busy} className="mt-6 flex cursor-pointer items-center gap-1.5 text-[13px] text-muted hover:text-ink">
              <RotateCcw size={13} /> Réinitialiser la démo
            </button>
          )}
        </Card>
      </div>
    </div>
  );
}

function SkillViewer({ md, rules }: { md: string | null; rules: string[] }) {
  if (md === null)
    return (
      <div className="grid h-64 place-items-center text-muted">
        <Loader2 className="animate-spin" />
      </div>
    );
  return (
    <pre className="max-h-[560px] overflow-auto whitespace-pre-wrap px-6 py-5 font-mono text-[12.5px] leading-relaxed text-ink-2" data-lenis-prevent>
      {md.split("\n").map((l, i) => {
        const isRule = rules.some((r) => r && l.includes(r.slice(0, 40)));
        const isHead = l.startsWith("#");
        return (
          <div key={i} className={cx(isHead && "mt-2 font-semibold text-ink", isRule && "-mx-2 rounded bg-accent-soft px-2 text-accent")}>
            {l || " "}
          </div>
        );
      })}
    </pre>
  );
}

function ShareCard({ slug, copied, setCopied }: { slug: string; copied: boolean; setCopied: (b: boolean) => void }) {
  return (
    <Card className="p-6">
      <div className="font-serif text-xl">Partager aux élèves</div>
      <p className="mt-1 text-[14px] text-muted">Deux choses à leur envoyer, par Moodle ou par e-mail.</p>
      <ol className="mt-5 space-y-5">
        <li className="flex gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line-2 text-[13px]">1</span>
          <div className="min-w-0 flex-1">
            <div className="text-[14.5px] font-medium">Le skill</div>
            <div className="mt-0.5 text-[13px] text-muted">Dans Claude : Paramètres → Capacités → Skills → Importer.</div>
            <ButtonLink href={`/api/skill/${slug}`} variant="outline" size="sm" className="mt-3">
              <Download size={14} /> Télécharger le .zip
            </ButtonLink>
          </div>
        </li>
        <li className="flex gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line-2 text-[13px]">2</span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[14.5px] font-medium">
              <Plug size={14} /> Le connecteur Boucle
            </div>
            <div className="mt-0.5 text-[13px] text-muted">Paramètres → Connecteurs → Ajouter un connecteur personnalisé. Il remonte les difficultés, avec l&apos;accord de l&apos;élève.</div>
            <div className="mt-3 flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-paper px-3 py-2 font-mono text-[12.5px]">{MCP_URL}</code>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(MCP_URL);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-line-2 text-muted hover:text-ink"
                aria-label="Copier"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        </li>
      </ol>
    </Card>
  );
}
