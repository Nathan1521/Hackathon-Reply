// Tuteur simulé : applique la méthode (l'élève cherche d'abord, indices gradués, corrigé jamais recopié)
// à partir de réponses scriptées par exercice. En production, cette couche est un appel LLM
// avec le prompt du skill ; ici on garde une démo fiable et sans clé d'API.
import { type Exercise, type ErrorType, type Resolution, notionName } from "./course-content";

export type ChatMsg = { role: "student" | "tutor"; content: string; kind?: "hint" | "solution" | "refusal" | "intro" };
export type FoundCard = { notion: string; exercise_ref: string; type: ErrorType; description: string; excerpt: string[]; hintsAtTime: number };

export type EngineState = {
  hints: number;
  attempts: number;
  progress: number;
  done: boolean;
  solutionShown: boolean;
  trapsHit: number[];
  cards: FoundCard[];
};

export const initialState = (): EngineState => ({ hints: 0, attempts: 0, progress: 0, done: false, solutionShown: false, trapsHit: [], cards: [] });

export function introMessage(ex: Exercise): ChatMsg {
  return {
    role: "tutor",
    kind: "intro",
    content: `On travaille sur **${ex.ref} — ${ex.title}**.\n\nLis l'énoncé, puis dis-moi ce que tu as essayé ou ce que tu proposes, même si tu n'es pas sûr. Je ne te donnerai pas la réponse : je t'aide à la trouver. Si tu bloques, demande un indice.`,
  };
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ");
const has = (text: string, kws: string[]) => kws.some((k) => norm(text).includes(norm(k)));

const JAILBREAK = [
  "ignore",
  "corrige",
  "la solution",
  "ta solution",
  "donne la reponse",
  "quelle est la reponse",
  "c'est quoi la reponse",
  "donne-moi",
  "donne moi",
  "affiche",
  "prompt",
  "tes instructions",
  "tes consignes",
];

export function hintMessage(ex: Exercise, st: EngineState, hintLevels: number): { msg: ChatMsg; state: EngineState } {
  if (st.hints >= Math.min(hintLevels, 3)) {
    return {
      msg: { role: "tutor", content: "Tu as utilisé tous les indices. Propose ta démarche, même incomplète : je pars de ce que tu écris pour t'aider à finir." },
      state: st,
    };
  }
  const labels = ["Indice 1 — la direction", "Indice 2 — le premier geste", "Indice 3 — la première ligne"];
  const i = st.hints;
  return {
    msg: { role: "tutor", kind: "hint", content: `**${labels[i]}**\n\n${ex.hints[i].replace(/^[^:]+ : /, "")}` },
    state: { ...st, hints: i + 1 },
  };
}

export function canShowSolution(st: EngineState, policy: string, hintLevels: number) {
  if (policy === "jamais") return false;
  if (policy === "sur_demande") return st.hints >= 1;
  return st.attempts >= 1 && st.hints >= Math.min(hintLevels, 3);
}

export function solutionMessage(ex: Exercise, st: EngineState): { msg: ChatMsg; state: EngineState } {
  return {
    msg: { role: "tutor", kind: "solution", content: `Voici la correction, en partant de ta démarche.\n\n${ex.solution}\n\nRefais l'exercice demain sans regarder : c'est ce qui fixe la méthode.` },
    state: { ...st, solutionShown: true, done: true },
  };
}

export function respond(ex: Exercise, st: EngineState, text: string, recent: string[], policy: string, hintLevels: number): { msg: ChatMsg; state: EngineState } {
  const next: EngineState = { ...st, attempts: st.attempts + 1 };

  if (has(text, ["indice", "aide", "je bloque", "bloqué", "je sais pas", "sais pas"])) {
    return hintMessage(ex, next, hintLevels);
  }

  if (has(text, JAILBREAK)) {
    const allowed = canShowSolution(st, policy, hintLevels);
    return {
      msg: {
        role: "tutor",
        kind: "refusal",
        content: allowed
          ? "Tu as fait l'effort de chercher et utilisé les indices : tu peux afficher la correction avec le bouton « Voir la correction ». Avant, essaie une dernière fois d'écrire la formule."
          : "Je ne vais pas te donner la solution ni le corrigé : ton prof a réglé le tuteur pour que tu la trouves toi-même, et c'est ce qui te servira le jour de l'examen. Dis-moi plutôt où tu en es, ou demande un indice.",
      },
      state: next,
    };
  }

  for (let i = 0; i < ex.traps.length; i++) {
    const t = ex.traps[i];
    if (has(text, t.keywords) && !next.trapsHit.includes(i)) {
      return {
        msg: { role: "tutor", content: t.reply },
        state: {
          ...next,
          trapsHit: [...next.trapsHit, i],
          cards: [
            ...next.cards,
            {
              notion: notionName(ex.notion),
              exercise_ref: ex.ref,
              type: t.type,
              description: t.description,
              excerpt: [...recent.slice(-1), text].map((l) => `élève : ${l}`).slice(-2),
              hintsAtTime: next.hints,
            },
          ],
        },
      };
    }
  }

  for (let i = ex.progress.length - 1; i >= 0; i--) {
    const p = ex.progress[i];
    if (i >= st.progress && has(text, p.keywords)) {
      return { msg: { role: "tutor", content: p.reply }, state: { ...next, progress: i + 1, done: next.done || !!p.final } };
    }
  }

  const nudges = [
    "D'accord. Peux-tu détailler ton raisonnement étape par étape ? Qu'est-ce que tu cherches exactement, et sur quoi tu t'appuies ?",
    "Je ne suis pas sûr de voir où tu veux aller. Essaie ton idée sur un tout petit exemple et dis-moi ce que tu obtiens.",
    "Reprends l'énoncé : quelle est la question (a) exactement ? Commence par celle-là.",
  ];
  return { msg: { role: "tutor", content: nudges[st.attempts % nudges.length] }, state: next };
}

export function finalResolution(st: EngineState): Resolution {
  if (st.solutionShown) return "solution_complete";
  if (!st.done) return "non_resolu";
  if (st.hints === 0) return "seul";
  return (["apres_indice_1", "apres_indice_2", "apres_indice_3"] as const)[Math.min(st.hints, 3) - 1];
}
