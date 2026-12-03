import type { DifficultyCard, Session } from "./supabase";

export const SOLVED = (r: string | null) => !!r && r !== "solution_complete" && r !== "non_resolu";
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

export function computeStats(sessions: Session[], cards: DifficultyCard[]) {
  const real = sessions.filter((s) => s.source !== "simulation");
  const realIds = new Set(real.map((s) => s.id));
  const rc = cards.filter((c) => realIds.has(c.session_id));

  const students = new Set(real.map((s) => s.student_pseudo)).size;
  const solved = real.filter((s) => SOLVED(s.resolution)).length;
  const avgHints = real.length ? real.reduce((a, s) => a + (s.hints_used ?? 0), 0) / real.length : 0;

  // Par notion, ventilé par type
  const byNotion = new Map<string, Record<string, number>>();
  for (const c of rc) {
    const m = byNotion.get(c.notion) ?? {};
    m[c.type] = (m[c.type] ?? 0) + 1;
    byNotion.set(c.notion, m);
  }
  const notions = [...byNotion.entries()]
    .map(([notion, types]) => ({ notion, types, total: Object.values(types).reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total);

  // Par exercice
  const exMap = new Map<string, { sessions: Session[]; cards: DifficultyCard[] }>();
  for (const s of real) {
    const k = s.exercise_ref ?? "—";
    const e = exMap.get(k) ?? { sessions: [], cards: [] };
    e.sessions.push(s);
    exMap.set(k, e);
  }
  for (const c of rc) exMap.get(c.exercise_ref ?? "—")?.cards.push(c);
  const exercises = [...exMap.entries()]
    .map(([ref, e]) => {
      const withErr = new Set(e.cards.map((c) => c.session_id)).size;
      const concept = new Set(e.cards.filter((c) => c.type === "erreur_conceptuelle").map((c) => c.session_id)).size;
      return {
        ref,
        n: e.sessions.length,
        errRate: pct(withErr, e.sessions.length),
        conceptRate: pct(concept, e.sessions.length),
        failRate: pct(e.sessions.filter((s) => !SOLVED(s.resolution)).length, e.sessions.length),
        notion: e.cards[0]?.notion ?? "",
      };
    })
    .sort((a, b) => b.errRate * b.n - a.errRate * a.n);

  // Difficultés les plus fréquentes (même description)
  const descMap = new Map<string, { desc: string; notion: string; type: string; ex: string; n: number; excerpt: string[] }>();
  for (const c of rc) {
    const k = c.description ?? "";
    const d = descMap.get(k) ?? { desc: k, notion: c.notion, type: c.type, ex: c.exercise_ref ?? "", n: 0, excerpt: c.excerpt ?? [] };
    d.n++;
    descMap.set(k, d);
  }
  const top = [...descMap.values()].sort((a, b) => b.n - a.n);

  // Activité sur 21 jours
  const days: { d: string; n: number }[] = [];
  const now = new Date();
  for (let i = 20; i >= 0; i--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = day.toISOString().slice(0, 10);
    days.push({ d: key, n: 0 });
  }
  for (const s of real) {
    const k = new Date(s.started_at);
    const key = new Date(k.getFullYear(), k.getMonth(), k.getDate()).toISOString().slice(0, 10);
    const e = days.find((x) => x.d === key);
    if (e) e.n++;
  }

  const alertEx = exercises.filter((e) => e.n >= 5).sort((a, b) => b.conceptRate - a.conceptRate)[0];
  const alertTop = alertEx ? top.find((t) => t.ex === alertEx.ref && t.type === "erreur_conceptuelle") : undefined;

  return {
    real,
    realCards: rc,
    students,
    solvedRate: pct(solved, real.length),
    avgHints,
    notions,
    exercises,
    top,
    days,
    alert: alertEx && alertTop && alertEx.conceptRate >= 20 ? { ex: alertEx, top: alertTop } : null,
  };
}

export function versionCompare(sessions: Session[], cards: DifficultyCard[], exercise: string) {
  const sim = sessions.filter((s) => s.source === "simulation" && s.exercise_ref === exercise);
  const f = (v: number) => {
    const ss = sim.filter((s) => s.tutor_version === v);
    const ids = new Set(ss.map((s) => s.id));
    return {
      n: ss.length,
      solvedNoSolution: pct(ss.filter((s) => SOLVED(s.resolution)).length, ss.length),
      avgHints: ss.length ? ss.reduce((a, s) => a + s.hints_used, 0) / ss.length : 0,
      fullSolution: pct(ss.filter((s) => s.resolution === "solution_complete").length, ss.length),
      concept: pct(new Set(cards.filter((c) => ids.has(c.session_id)).map((c) => c.session_id)).size, ss.length),
    };
  };
  return { v1: f(1), v2: f(2) };
}
