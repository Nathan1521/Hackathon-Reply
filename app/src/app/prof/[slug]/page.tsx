"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  FileSearch,
  Users,
  ClipboardList,
  GitPullRequestArrow,
  Settings2,
  AlertTriangle,
  RefreshCw,
  Lock,
  Eye,
  X,
  Check,
  Printer,
  Download,
  Copy,
  ExternalLink,
  ArrowRight,
  Sparkles,
  Loader2,
  RotateCcw,
  Plug,
  FlaskConical,
} from "lucide-react";
import { supabase, type Course, type Session, type DifficultyCard, type Patch, type TutorVersion, type Message } from "@/lib/supabase";
import { computeStats, versionCompare, pct } from "@/lib/stats";
import { ERROR_TYPES, RESOLUTIONS, typeLabel, typeColor, resolutionLabel } from "@/lib/course-content";
import { generateDemoData, DEMO_COURSE_ID, DEMO_PATCH } from "@/lib/seed-data";
import { Logo, Button, ButtonLink, Card, Badge, RichText, cx } from "@/components/ui";

type Data = {
  course: Course;
  sessions: Session[];
  cards: DifficultyCard[];
  patches: Patch[];
  versions: TutorVersion[];
  offline?: boolean;
};

const TABS = [
  { id: "overview", t: "Vue d'ensemble", icon: LayoutDashboard },
  { id: "cards", t: "Fiches erreurs", icon: FileSearch },
  { id: "students", t: "Élèves", icon: Users },
  { id: "report", t: "Rapport", icon: ClipboardList },
  { id: "patches", t: "Correctifs", icon: GitPullRequestArrow },
  { id: "skill", t: "Skill et partage", icon: Settings2 },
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
      exam_date: new Date(Date.now() + 18 * 86400000).toISOString().slice(0, 10),
      settings: null,
      created_at: new Date().toISOString(),
    },
    sessions: sessions as Session[],
    cards: cards as unknown as DifficultyCard[],
    patches: [{ id: "p1", course_id: DEMO_COURSE_ID, from_version: 1, to_version: null, status: "propose", created_at: new Date().toISOString(), ...DEMO_PATCH }],
    versions: [{ id: "v1", course_id: DEMO_COURSE_ID, version: 1, system_prompt: "(hors ligne)", changelog: "Création du skill", created_at: new Date().toISOString() }],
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
    const d = await load(slug);
    setData(d);
    setRefreshing(false);
  }, [slug]);

  useEffect(() => {
    refresh();
    const t = setInterval(() => {
      if (document.visibilityState === "visible") load(slug).then((d) => d && setData(d));
    }, 8000);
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
          <p className="mt-2 text-muted">Ce lien ne correspond à aucun tuteur publié.</p>
          <ButtonLink href="/prof/demo" className="mt-6">
            Voir le tableau de bord démo
          </ButtonLink>
        </div>
      </div>
    );

  const currentVersion = data.versions[0]?.version ?? 1;
  const daysToExam = data.course.exam_date ? Math.ceil((new Date(data.course.exam_date).getTime() - Date.now()) / 86400000) : null;
  const pendingPatches = data.patches.filter((p) => p.status === "propose").length;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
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
            <Badge tone="accent">Skill v{currentVersion}</Badge>
            {daysToExam !== null && daysToExam > 0 && <Badge tone="gold">Examen dans {daysToExam} j</Badge>}
            <button onClick={refresh} className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-black/5" aria-label="Actualiser">
              <RefreshCw size={15} className={cx(refreshing && "animate-spin")} />
            </button>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cx(
                "flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-3 py-3 text-[13.5px]",
                tab === t.id ? "border-ink font-medium text-ink" : "border-transparent text-muted hover:text-ink"
              )}
            >
              <t.icon size={15} /> {t.t}
              {t.id === "patches" && pendingPatches > 0 && <span className="grid h-4.5 min-w-4.5 place-items-center rounded-full bg-warn px-1 text-[10.5px] text-white">{pendingPatches}</span>}
            </button>
          ))}
        </div>
      </header>

      {data.offline && (
        <div className="bg-gold-soft px-5 py-2 text-center text-[12.5px] text-[#8a6118]">Mode hors ligne : données de démo locales.</div>
      )}

      <main key={tab} className="rise mx-auto w-full max-w-7xl flex-1 px-5 py-8">
        {stats && stats.real.length === 0 && tab !== "skill" && tab !== "patches" ? (
          <EmptyState slug={data.course.slug} />
        ) : (
          <>
            {tab === "overview" && stats && <Overview stats={stats} go={setTab} />}
            {tab === "cards" && stats && <Cards cards={stats.realCards} />}
            {tab === "students" && stats && <Students sessions={stats.real} cards={stats.realCards} />}
            {tab === "report" && stats && <Report data={data} stats={stats} daysToExam={daysToExam} />}
          </>
        )}
        {tab === "patches" && <Patches data={data} onChange={refresh} />}
        {tab === "skill" && <SkillTab data={data} />}
      </main>
    </div>
  );
}

function EmptyState({ slug }: { slug: string }) {
  return (
    <Card className="mx-auto max-w-2xl p-10 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent">
        <Sparkles size={22} />
      </div>
      <div className="mt-5 font-serif text-3xl">En attente des premières séances</div>
      <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">
        Partagez le lien élève. Chaque séance terminée apparaît ici sous forme de fiches erreurs, et la page se met à jour toute seule.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink href={`/t/${slug}`} variant="outline">
          <ExternalLink size={15} /> Faire une séance test
        </ButtonLink>
        <ButtonLink href="/prof/demo">
          Voir un tableau de bord rempli <ArrowRight size={15} />
        </ButtonLink>
      </div>
    </Card>
  );
}

/* -------------------------------- Vue d'ensemble -------------------------------- */

type Stats = ReturnType<typeof computeStats>;

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card className="p-5">
      <div className="text-[12.5px] text-muted">{label}</div>
      <div className="mt-2 font-serif text-[34px] leading-none tracking-tight">{value}</div>
      {sub && <div className="mt-2 text-[12px] text-muted">{sub}</div>}
    </Card>
  );
}

function Overview({ stats, go }: { stats: Stats; go: (t: TabId) => void }) {
  const maxNotion = Math.max(...stats.notions.map((n) => n.total), 1);
  const maxDay = Math.max(...stats.days.map((d) => d.n), 1);
  return (
    <div className="space-y-6">
      {stats.alert && (
        <div className="flex flex-col gap-4 rounded-2xl border border-warn/30 bg-warn-soft/60 p-5 md:flex-row md:items-center">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-warn text-white">
            <AlertTriangle size={19} />
          </div>
          <div className="flex-1">
            <div className="text-[12px] font-medium uppercase tracking-wide text-warn">Point d&apos;attention</div>
            <div className="mt-0.5 text-[15.5px] leading-snug">
              <b>{stats.alert.ex.conceptRate} %</b> des séances sur <b>{stats.alert.ex.ref}</b> contiennent la même erreur conceptuelle :{" "}
              {stats.alert.top.desc.charAt(0).toLowerCase() + stats.alert.top.desc.slice(1)}.
            </div>
          </div>
          <Button variant="primary" onClick={() => go("patches")}>
            Voir le correctif proposé <ArrowRight size={15} />
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Séances" value={String(stats.real.length)} sub="sur les 3 dernières semaines" />
        <Kpi label="Élèves actifs" value={String(stats.students)} sub="identifiants pseudonymisés" />
        <Kpi label="Résolues sans la solution" value={`${stats.solvedRate} %`} sub="l'élève a trouvé, avec ou sans indice" />
        <Kpi label="Indices par séance" value={stats.avgHints.toFixed(1).replace(".", ",")} sub="moyenne, sur 3 maximum" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="font-serif text-xl">Difficultés par notion</div>
            <div className="flex flex-wrap gap-3">
              {ERROR_TYPES.map((t) => (
                <span key={t.id} className="flex items-center gap-1.5 text-[11.5px] text-muted">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: t.color }} />
                  {t.short}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-6 space-y-4">
            {stats.notions.map((n) => (
              <div key={n.notion}>
                <div className="mb-1.5 flex justify-between text-[13.5px]">
                  <span>{n.notion}</span>
                  <span className="text-muted">{n.total} fiches</span>
                </div>
                <div className="flex h-3 overflow-hidden rounded-full bg-black/[0.04]" style={{ width: `${(n.total / maxNotion) * 100}%` }}>
                  {ERROR_TYPES.map((t) =>
                    n.types[t.id] ? <div key={t.id} title={`${t.label} : ${n.types[t.id]}`} style={{ width: `${(n.types[t.id] / n.total) * 100}%`, background: t.color }} /> : null
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="font-serif text-xl">À reprendre en amphi</div>
          <p className="mt-1 text-[13px] text-muted">Les trois difficultés les plus fréquentes cette période.</p>
          <ol className="mt-5 space-y-4">
            {stats.top.slice(0, 3).map((t, i) => (
              <li key={t.desc} className="flex gap-3">
                <span className="font-serif text-2xl leading-none text-faint">{i + 1}</span>
                <div>
                  <div className="text-[14px] leading-snug">{t.desc}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge>{t.ex}</Badge>
                    <span className="text-[12px]" style={{ color: typeColor(t.type) }}>
                      {typeLabel(t.type)}
                    </span>
                    <span className="text-[12px] text-muted">· {t.n} séances</span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <button onClick={() => go("report")} className="mt-6 cursor-pointer text-[13px] font-medium text-accent hover:underline">
            Lire le rapport complet →
          </button>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden">
          <div className="p-6 pb-3 font-serif text-xl">Exercices</div>
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="border-y border-line bg-paper/60 text-left text-[12px] text-muted">
                <th className="px-6 py-2.5 font-medium">Exercice</th>
                <th className="px-3 py-2.5 text-right font-medium">Séances</th>
                <th className="px-3 py-2.5 font-medium">Avec une difficulté</th>
                <th className="px-6 py-2.5 text-right font-medium">Non trouvé seul</th>
              </tr>
            </thead>
            <tbody>
              {stats.exercises.map((e) => (
                <tr key={e.ref} className="border-b border-line last:border-0">
                  <td className="px-6 py-3">
                    <div className="font-medium">{e.ref}</div>
                    <div className="text-[12px] text-muted">{e.notion}</div>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">{e.n}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 rounded-full bg-black/[0.05]">
                        <div className="h-1.5 rounded-full bg-warn" style={{ width: `${e.errRate}%` }} />
                      </div>
                      <span className="tabular-nums text-muted">{e.errRate} %</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-right tabular-nums">{e.failRate} %</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card className="p-6">
          <div className="font-serif text-xl">Activité</div>
          <p className="mt-1 text-[13px] text-muted">Séances par jour, 3 dernières semaines</p>
          <div className="mt-6 flex h-36 items-end gap-1">
            {stats.days.map((d) => (
              <div key={d.d} className="group relative flex-1">
                <div className="rounded-t bg-accent/80 transition-colors group-hover:bg-accent" style={{ height: `${Math.max((d.n / maxDay) * 136, d.n ? 4 : 1)}px` }} />
                <div className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-[11px] text-paper group-hover:block">
                  {d.n} · {new Date(d.d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-faint">
            <span>il y a 3 semaines</span>
            <span>aujourd&apos;hui</span>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------- Fiches erreurs -------------------------------- */

function Cards({ cards }: { cards: DifficultyCard[] }) {
  const [notion, setNotion] = useState("");
  const [type, setType] = useState("");
  const [res, setRes] = useState("");
  const notions = [...new Set(cards.map((c) => c.notion))];
  const list = cards.filter((c) => (!notion || c.notion === notion) && (!type || c.type === type) && (!res || c.resolution === res));
  const sel = "h-9 rounded-full border border-line-2 bg-card px-3.5 text-[13px] outline-none";
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-serif text-2xl">Fiches erreurs</div>
          <p className="mt-1 text-[13.5px] text-muted">
            Chaque difficulté repérée par l&apos;analyste dans une séance. Extraits anonymisés, jamais de nom.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select className={sel} value={notion} onChange={(e) => setNotion(e.target.value)}>
            <option value="">Toutes les notions</option>
            {notions.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <select className={sel} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Tous les types</option>
            {ERROR_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <select className={sel} value={res} onChange={(e) => setRes(e.target.value)}>
            <option value="">Toutes les issues</option>
            {RESOLUTIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-2 text-[12.5px] text-muted">{list.length} fiches</div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, 60).map((c) => (
          <Card key={c.id} className="flex flex-col p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium" style={{ color: typeColor(c.type) }}>
                <span className="h-2 w-2 rounded-full" style={{ background: typeColor(c.type) }} />
                {typeLabel(c.type)}
              </span>
              <span className="text-[11.5px] text-faint">{new Date(c.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
            </div>
            <div className="mt-3 text-[14.5px] font-medium leading-snug">{c.description}</div>
            <div className="mt-3 space-y-1 rounded-xl bg-paper p-3 font-mono text-[12px] leading-relaxed text-ink-2">
              {(c.excerpt ?? []).map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-1">
              <Badge>{c.notion}</Badge>
              <Badge>{c.exercise_ref}</Badge>
              <Badge tone={c.resolution === "non_resolu" || c.resolution === "solution_complete" ? "warn" : "accent"}>{resolutionLabel(c.resolution ?? "")}</Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- Élèves -------------------------------- */

function Students({ sessions, cards }: { sessions: Session[]; cards: DifficultyCard[] }) {
  const [open, setOpen] = useState<Session | null>(null);
  const rows = useMemo(() => {
    const m = new Map<string, { pseudo: string; sessions: Session[]; cards: DifficultyCard[] }>();
    for (const s of sessions) {
      const r = m.get(s.student_pseudo) ?? { pseudo: s.student_pseudo, sessions: [], cards: [] };
      r.sessions.push(s);
      m.set(s.student_pseudo, r);
    }
    const bySession = new Map(sessions.map((s) => [s.id, s.student_pseudo]));
    for (const c of cards) m.get(bySession.get(c.session_id) ?? "")?.cards.push(c);
    return [...m.values()].sort((a, b) => b.sessions.length - a.sessions.length);
  }, [sessions, cards]);

  return (
    <div>
      <div className="font-serif text-2xl">Élèves</div>
      <p className="mt-1 max-w-3xl text-[13.5px] text-muted">
        Identifiants pseudonymisés. Vous voyez les tendances de chaque élève ; le détail d&apos;une séance n&apos;est visible que s&apos;il a choisi de la partager avec vous.
      </p>
      <Card className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] text-[13.5px]">
          <thead>
            <tr className="border-b border-line bg-paper/60 text-left text-[12px] text-muted">
              <th className="px-5 py-2.5 font-medium">Élève</th>
              <th className="px-3 py-2.5 text-right font-medium">Séances</th>
              <th className="px-3 py-2.5 font-medium">Trouvé seul ou avec indices</th>
              <th className="px-3 py-2.5 font-medium">Piège récurrent</th>
              <th className="px-5 py-2.5 font-medium">Séances partagées</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const solved = r.sessions.filter((s) => s.resolution && !["solution_complete", "non_resolu"].includes(s.resolution)).length;
              const counts = new Map<string, number>();
              r.cards.forEach((c) => counts.set(c.description ?? "", (counts.get(c.description ?? "") ?? 0) + 1));
              const rec = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
              const shared = r.sessions.filter((s) => s.shared_with_teacher);
              return (
                <tr key={r.pseudo} className="border-b border-line last:border-0">
                  <td className="px-5 py-3 font-medium">{r.pseudo}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{r.sessions.length}</td>
                  <td className="px-3 py-3 tabular-nums">{pct(solved, r.sessions.length)} %</td>
                  <td className="max-w-xs px-3 py-3 text-ink-2">
                    {rec && rec[1] >= 2 ? <span>{rec[0]} <span className="text-muted">(×{rec[1]})</span></span> : <span className="text-faint">—</span>}
                  </td>
                  <td className="px-5 py-3">
                    {shared.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {shared.map((s) => (
                          <button key={s.id} onClick={() => setOpen(s)} className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-[12px] font-medium text-accent hover:bg-accent hover:text-white">
                            <Eye size={12} /> {s.exercise_ref}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[12px] text-faint">
                        <Lock size={12} /> privées
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      {open && <Transcript session={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Transcript({ session, onClose }: { session: Session; onClose: () => void }) {
  const [msgs, setMsgs] = useState<Message[] | null>(null);
  useEffect(() => {
    if (!supabase) return setMsgs([]);
    supabase
      .from("messages")
      .select("*")
      .eq("session_id", session.id)
      .order("created_at")
      .then(({ data }) => setMsgs(data ?? []));
  }, [session.id]);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/30" onClick={onClose}>
      <div className="rise flex h-full w-full max-w-lg flex-col bg-paper shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <div className="font-medium">
              {session.student_pseudo} · {session.exercise_ref}
            </div>
            <div className="text-[12px] text-muted">Séance partagée par l&apos;élève · {resolutionLabel(session.resolution ?? "")}</div>
          </div>
          <button onClick={onClose} className="cursor-pointer text-muted hover:text-ink" aria-label="Fermer">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-6">
          {msgs === null && <Loader2 className="mx-auto animate-spin text-muted" />}
          {msgs?.length === 0 && <div className="text-center text-[13px] text-muted">Aucun message enregistré.</div>}
          {msgs?.map((m) => (
            <div key={m.id} className={cx("flex", m.role === "student" ? "justify-end" : "justify-start")}>
              <div
                className={cx(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed",
                  m.role === "student" ? "rounded-br-md bg-ink text-paper" : "rounded-bl-md border border-line bg-white"
                )}
              >
                <RichText text={m.content} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- Rapport -------------------------------- */

function Report({ data, stats, daysToExam }: { data: Data; stats: Stats; daysToExam: number | null }) {
  const week = stats.real.filter((s) => Date.now() - new Date(s.started_at).getTime() < 7 * 86400000);
  const worst = stats.notions[0];
  const conceptShare = pct(stats.realCards.filter((c) => c.type === "erreur_conceptuelle").length, stats.realCards.length);
  const prereq = stats.top.filter((t) => t.type === "prerequis_manquant").slice(0, 2);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="no-print mb-4 flex justify-end">
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer size={14} /> Imprimer / PDF
        </Button>
      </div>
      <Card className="p-8 md:p-12">
        <div className="text-[12px] uppercase tracking-[0.14em] text-muted">Rapport agrégé · {new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</div>
        <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight">{data.course.name}</h1>
        <div className="mt-1 text-[14px] text-muted">
          {data.course.level} · {data.course.institution} · {data.course.teacher_name}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 border-y border-line py-6 sm:grid-cols-4">
          {[
            [String(stats.real.length), "séances au total"],
            [String(week.length), "cette semaine"],
            [String(stats.students), "élèves actifs"],
            [daysToExam && daysToExam > 0 ? `J-${daysToExam}` : "—", "avant l'examen"],
          ].map(([v, l]) => (
            <div key={l}>
              <div className="font-serif text-3xl">{v}</div>
              <div className="text-[12px] text-muted">{l}</div>
            </div>
          ))}
        </div>

        <h2 className="mt-8 font-serif text-2xl">En bref</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
          {stats.solvedRate} % des séances se terminent avec un exercice trouvé par l&apos;élève, seul ou avec des indices, et les élèves utilisent en moyenne{" "}
          {stats.avgHints.toFixed(1).replace(".", ",")} indice par séance. La notion qui concentre le plus de difficultés est <b>{worst?.notion}</b> ({worst?.total} fiches).{" "}
          {conceptShare} % des difficultés sont des erreurs conceptuelles : ce ne sont pas des fautes d&apos;inattention, mais des idées fausses qu&apos;un exercice de plus ne corrigera pas.
        </p>

        <h2 className="mt-8 font-serif text-2xl">Ce qu&apos;il faudrait reprendre en amphi</h2>
        <ol className="mt-4 space-y-4">
          {stats.top.slice(0, 3).map((t, i) => (
            <li key={t.desc} className="flex gap-4">
              <span className="font-serif text-2xl text-faint">{i + 1}</span>
              <div>
                <div className="text-[15px] font-medium leading-snug">{t.desc}</div>
                <div className="mt-1 text-[13.5px] text-muted">
                  {t.notion} · {t.ex} · {typeLabel(t.type).toLowerCase()} · {t.n} séances
                </div>
                <div className="mt-2 rounded-lg bg-paper px-3 py-2 font-mono text-[12px] text-ink-2">{t.excerpt[0]}</div>
              </div>
            </li>
          ))}
        </ol>

        {prereq.length > 0 && (
          <>
            <h2 className="mt-8 font-serif text-2xl">Prérequis fragiles</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-ink-2">
              {prereq.map((p) => (
                <li key={p.desc}>
                  {p.desc} ({p.n} séances)
                </li>
              ))}
            </ul>
          </>
        )}

        <h2 className="mt-8 font-serif text-2xl">Exercices les plus bloquants</h2>
        <table className="mt-4 w-full text-[14px]">
          <tbody>
            {stats.exercises.slice(0, 4).map((e) => (
              <tr key={e.ref} className="border-b border-line">
                <td className="py-2.5 font-medium">{e.ref}</td>
                <td className="py-2.5 text-muted">{e.notion}</td>
                <td className="py-2.5 text-right">{e.errRate} % avec difficulté</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-10 border-t border-line pt-4 text-[12px] leading-relaxed text-faint">
          Données agrégées et pseudonymisées. Aucune statistique n&apos;est calculée en dessous de 5 élèves. Les séances de simulation (élèves simulés utilisés pour mesurer les versions du tuteur) sont exclues de ce rapport.
        </p>
      </Card>
    </div>
  );
}

/* -------------------------------- Correctifs -------------------------------- */

function Patches({ data, onChange }: { data: Data; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const current = data.versions[0]?.version ?? 1;
  const accepted = data.patches.filter((p) => p.status === "accepte");
  const proposed = data.patches.filter((p) => p.status === "propose");
  const cmp = versionCompare(data.sessions, data.cards, "TD4-Q2");
  const hasMeasure = cmp.v1.n > 0 && cmp.v2.n > 0;

  async function accept(p: Patch) {
    if (!supabase) return;
    setBusy(true);
    const prev = data.versions[0];
    const next = current + 1;
    await supabase.from("tutor_versions").insert({
      course_id: data.course.id,
      version: next,
      system_prompt: `${prev?.system_prompt ?? ""}\n  v${next} — ${p.after_text}`,
      changelog: `Correctif « ${p.notion} » validé`,
    });
    await supabase.from("patches").update({ status: "accepte", to_version: next }).eq("id", p.id);
    setBusy(false);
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
    await supabase.from("sessions").delete().eq("course_id", data.course.id).eq("source", "demo_live");
    setBusy(false);
    onChange();
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="font-serif text-2xl">Correctifs du tuteur</div>
          <p className="mt-1 max-w-2xl text-[13.5px] text-muted">
            Quand une erreur se répète, l&apos;analyste propose une modification ciblée du tuteur. Rien ne change sans votre validation, et chaque version est mesurée.
          </p>
        </div>
        {data.course.slug === "demo" && (accepted.length > 0 || data.patches.some((p) => p.status === "refuse")) && (
          <Button variant="ghost" size="sm" onClick={resetDemo} disabled={busy}>
            <RotateCcw size={14} /> Réinitialiser la démo
          </Button>
        )}
      </div>

      {proposed.length === 0 && accepted.length === 0 && (
        <Card className="mt-6 p-8 text-center text-[14px] text-muted">
          Aucun correctif pour l&apos;instant. Ils apparaissent quand une même erreur touche au moins 30 % des séances d&apos;un exercice.
        </Card>
      )}

      {proposed.map((p) => (
        <Card key={p.id} className="mt-6 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
            <div className="flex items-center gap-2.5">
              <Badge tone="warn">Proposé</Badge>
              <span className="font-medium">{p.notion}</span>
              <span className="text-[13px] text-muted">· {p.section}</span>
            </div>
            <span className="text-[12.5px] text-muted">
              v{current} → v{current + 1}
            </span>
          </div>
          <div className="px-6 py-5">
            <div className="text-[12px] font-medium uppercase tracking-wide text-muted">Pourquoi</div>
            <p className="mt-1.5 text-[14.5px] leading-relaxed">{p.rationale}</p>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-line bg-paper p-4">
                <div className="text-[12px] font-medium text-muted">Avant</div>
                <div className="mt-1.5 text-[14px] leading-relaxed text-ink-2 line-through decoration-faint">{p.before_text}</div>
              </div>
              <div className="rounded-xl border border-accent/30 bg-accent-soft/50 p-4">
                <div className="text-[12px] font-medium text-accent">Après</div>
                <div className="mt-1.5 text-[14px] leading-relaxed">{p.after_text}</div>
              </div>
            </div>
            <div className="mt-4 text-[12.5px] text-muted">
              Compatible avec la méthode pédagogique : le correctif ne donne pas la réponse plus vite, il change la façon d&apos;amener l&apos;élève à son erreur.
            </div>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-line bg-paper/50 px-6 py-4">
            <Button variant="warm" onClick={() => accept(p)} disabled={busy || !supabase}>
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} Accepter et publier la v{current + 1}
            </Button>
            <Button variant="ghost" onClick={() => refuse(p)} disabled={busy || !supabase}>
              Refuser
            </Button>
          </div>
        </Card>
      ))}

      {accepted.map((p) => (
        <Card key={p.id} className="mt-6 p-6">
          <div className="flex items-center gap-2.5">
            <Badge tone="accent">
              <Check size={12} /> Accepté · v{p.to_version}
            </Badge>
            <span className="font-medium">{p.notion}</span>
          </div>
          <p className="mt-3 text-[14px] leading-relaxed text-ink-2">{p.after_text}</p>

          {hasMeasure && p.notion === "Programmation dynamique" && (
            <div className="mt-6 border-t border-line pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-serif text-xl">Mesure avant / après sur TD4-Q2</div>
                <Badge tone="blue">
                  <FlaskConical size={12} /> {cmp.v1.n} élèves simulés, mêmes personas en v1 et v2
                </Badge>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {[
                  { l: "Résolu sans la solution", a: cmp.v1.solvedNoSolution, b: cmp.v2.solvedNoSolution, u: " %", good: "up" },
                  { l: "Solution complète demandée", a: cmp.v1.fullSolution, b: cmp.v2.fullSolution, u: " %", good: "down" },
                  { l: "Indices par séance", a: cmp.v1.avgHints, b: cmp.v2.avgHints, u: "", good: "down" },
                ].map((m) => {
                  const max = Math.max(m.a, m.b, 1);
                  const fmt = (x: number) => (m.u ? `${Math.round(x)}${m.u}` : x.toFixed(1).replace(".", ","));
                  return (
                    <div key={m.l} className="rounded-xl border border-line p-4">
                      <div className="text-[12.5px] text-muted">{m.l}</div>
                      <div className="mt-3 space-y-2">
                        {[
                          ["v1", m.a, "#a3a198"],
                          ["v2", m.b, "#2d5a4a"],
                        ].map(([v, x, c]) => (
                          <div key={v as string} className="flex items-center gap-2 text-[12.5px]">
                            <span className="w-5 text-muted">{v}</span>
                            <div className="h-2.5 flex-1 rounded-full bg-black/[0.04]">
                              <div className="h-2.5 rounded-full" style={{ width: `${((x as number) / max) * 100}%`, background: c as string }} />
                            </div>
                            <span className="w-10 text-right tabular-nums">{fmt(x as number)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-[12.5px] leading-relaxed text-muted">
                Protocole : 12 profils d&apos;élèves simulés, avec des erreurs fixées à l&apos;avance, rejouent l&apos;exercice avec chaque version du tuteur. C&apos;est un indicateur reproductible, pas une preuve statistique ; la mesure sur vos vrais élèves s&apos;affiche ici dès 10 séances en v2.
              </p>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

/* -------------------------------- Skill & partage -------------------------------- */

function SkillTab({ data }: { data: Data }) {
  const [copied, setCopied] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const link = typeof window !== "undefined" ? `${window.location.origin}/t/${data.course.slug}` : "";

  function exportCsv() {
    const header = "date,exercice,notion,type,description,resolution,indices";
    const rows = data.cards
      .filter((c) => data.sessions.find((s) => s.id === c.session_id)?.source !== "simulation")
      .map((c) => [c.created_at.slice(0, 10), c.exercise_ref, c.notion, c.type, `"${(c.description ?? "").replace(/"/g, '""')}"`, c.resolution, c.hints_used].join(","));
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `fiches-erreurs-${data.course.slug}.csv`;
    a.click();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-6">
        <Card className="p-6">
          <div className="text-[12px] text-muted">Lien élève</div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="flex-1 truncate rounded-xl bg-paper px-4 py-3 font-mono text-[13.5px]">{link}</code>
            <Button
              variant="outline"
              onClick={() => {
                navigator.clipboard?.writeText(link);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copié" : "Copier"}
            </Button>
            <ButtonLink href={`/t/${data.course.slug}`} variant="outline">
              <ExternalLink size={15} /> Ouvrir
            </ButtonLink>
          </div>
        </Card>
        <Card className="p-6">
          <div className="font-serif text-xl">Versions du skill</div>
          <div className="mt-4 space-y-3">
            {data.versions.map((v, i) => (
              <div key={v.id} className="flex items-start gap-3">
                <span className={cx("mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] font-medium", i === 0 ? "bg-accent text-white" : "bg-paper text-muted")}>
                  v{v.version}
                </span>
                <div>
                  <div className="text-[14px] font-medium">
                    {v.changelog} {i === 0 && <span className="ml-1 text-[12px] font-normal text-accent">· en ligne</span>}
                  </div>
                  <div className="text-[12px] text-muted">{new Date(v.created_at).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}</div>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => setShowPrompt(!showPrompt)} className="mt-5 cursor-pointer text-[13px] font-medium text-accent hover:underline">
            {showPrompt ? "Masquer" : "Voir"} le prompt de la version en ligne
          </button>
          {showPrompt && (
            <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl bg-ink p-4 font-mono text-[11.5px] leading-relaxed text-paper/85">{data.versions[0]?.system_prompt}</pre>
          )}
        </Card>
      </div>
      <Card className="p-6">
        <div className="flex items-center gap-2 font-serif text-xl">
          <Plug size={18} /> Intégrations
        </div>
        <p className="mt-1 text-[13px] text-muted">Récupérez les fiches erreurs là où vous travaillez déjà.</p>
        <div className="mt-5 space-y-2.5">
          <button onClick={exportCsv} className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-line-2 bg-white p-3.5 text-left hover:border-ink">
            <Download size={17} className="text-accent" />
            <div className="flex-1">
              <div className="text-[14px] font-medium">Exporter les fiches (CSV)</div>
              <div className="text-[12px] text-muted">Pour Excel, Sheets ou vos propres analyses</div>
            </div>
          </button>
          {[
            ["Moodle (LTI)", "Le tuteur dans votre espace de cours, connexion automatique des élèves"],
            ["Google Drive / OneDrive", "Rapport hebdomadaire déposé dans un dossier partagé"],
            ["API", "Fiches erreurs en JSON pour l'équipe pédagogique"],
          ].map(([t, d]) => (
            <div key={t} className="flex items-center gap-3 rounded-xl border border-line p-3.5">
              <Plug size={17} className="text-faint" />
              <div className="flex-1">
                <div className="text-[14px] font-medium">{t}</div>
                <div className="text-[12px] text-muted">{d}</div>
              </div>
              <Badge>Bientôt</Badge>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-xl bg-paper p-4 text-[12.5px] leading-relaxed text-ink-2">
          <div className="mb-1 flex items-center gap-1.5 font-medium">
            <Lock size={13} /> Vie privée
          </div>
          Statistiques agrégées, extraits anonymisés, aucune donnée en dessous de 5 élèves. Une séance n&apos;est lisible en détail que si l&apos;élève la partage.
        </div>
        <Link href="/onboarding" className="mt-6 inline-block text-[13px] font-medium text-accent hover:underline">
          Créer un autre tuteur →
        </Link>
      </Card>
    </div>
  );
}
