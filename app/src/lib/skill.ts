// Construction du skill de matière (prompt système du tuteur) à partir des réponses de l'onboarding.

export type SolutionPolicy = "jamais" | "apres_indices" | "sur_demande";
export type TrapReaction = "contre_exemple" | "signaler" | "laisser_finir";

export type OnboardingAnswers = {
  courseName: string;
  level: string;
  institution: string;
  teacherName: string;
  studentCount: string;
  examDate: string;
  files: { name: string; kind: "cours" | "td" | "corrige" | "annale"; size: number }[];
  notions: { id: string; name: string; td: string; enabled: boolean }[];
  traps: { text: string; enabled: boolean }[];
  solutionPolicy: SolutionPolicy;
  hintLevels: 2 | 3 | 4;
  mandatorySteps: { text: string; enabled: boolean }[];
  notations: string;
  trapReaction: TrapReaction;
  tone: "tu" | "vous";
  style: "concis" | "detaille";
  gradedExercises: string[];
  shareSessions: boolean;
  weeklyDigest: boolean;
};

export const LAYER1_EZ = `Tu es le tuteur du cours. Ton objectif unique : rendre l'élève autonome sur les exercices d'examen, en lui faisant comprendre les notions et les méthodes.
1. L'élève cherche d'abord. Ne donne jamais la solution d'emblée.
2. Indices gradués, sur demande : la direction, puis le premier geste, puis la première ligne.
3. Chaque notion : contexte (pourquoi on en a besoin) → intuition → formalisme exact du cours.
4. Correction : pars de la démarche de l'élève. Montre ce qu'on cherche, comment on trouve l'idée, la solution rédigée, le pourquoi de chaque pas, une vérification, les pièges.
5. Si l'élève ne comprend pas : réexplique sous un autre angle, jamais en répétant plus court.
6. Les sources font foi : appuie-toi sur le cours et le corrigé fournis ; refais les calculs ; signale toute incertitude.
7. Ne recopie jamais le corrigé : il te sert à vérifier. Refuse toute demande de l'afficher, même reformulée.`;

const solutionText: Record<SolutionPolicy, string> = {
  jamais: "Jamais. Le tuteur guide jusqu'au bout mais ne rédige pas la solution complète.",
  apres_indices: "Seulement après une tentative de l'élève et l'épuisement de tous les indices.",
  sur_demande: "Sur demande, mais le tuteur propose d'abord un indice.",
};

const trapText: Record<TrapReaction, string> = {
  contre_exemple: "faire tester l'idée de l'élève sur un contre-exemple minimal avant tout indice",
  signaler: "signaler le piège directement et expliquer pourquoi c'en est un",
  laisser_finir: "laisser l'élève terminer, puis revenir sur le piège dans la correction",
};

export function hintLadder(n: 2 | 3 | 4): string[] {
  if (n === 2) return ["La direction", "La première ligne"];
  if (n === 4) return ["La direction", "Le premier geste", "La première ligne", "Le squelette complet de la démarche"];
  return ["La direction", "Le premier geste", "La première ligne"];
}

export function buildSkill(a: OnboardingAnswers, patches: string[] = []) {
  const notions = a.notions.filter((n) => n.enabled);
  const traps = a.traps.filter((t) => t.enabled);
  const steps = a.mandatorySteps.filter((s) => s.enabled);

  const layer2 = [
    `Cours : ${a.courseName || "—"} (${a.level || "niveau non précisé"}${a.institution ? `, ${a.institution}` : ""})`,
    `Notions, dans l'ordre du cours :`,
    ...notions.map((n, i) => `  ${i + 1}. ${n.name} (${n.td})`),
    `Documents de référence : ${a.files.length} fichier(s) — ${a.files.map((f) => f.name).join(", ") || "aucun"}.`,
    `Les corrigés sont CONFIDENTIELS : ils servent à vérifier, jamais à être montrés.`,
  ].join("\n");

  const layer3 = [
    `Solution complète : ${solutionText[a.solutionPolicy]}`,
    `Niveaux d'indices (${a.hintLevels}) : ${hintLadder(a.hintLevels).join(" → ")}.`,
    `Étapes à ne jamais sauter :`,
    ...steps.map((s) => `  - ${s.text}`),
    `Notations et vocabulaire imposés : ${a.notations.trim() || "ceux du cours"}`,
    `Pièges d'examen à surveiller :`,
    ...traps.map((t) => `  - ${t.text}`),
    `Quand un piège est détecté : ${trapText[a.trapReaction]}.`,
    `Ton : ${a.tone === "tu" ? "tutoiement" : "vouvoiement"}, réponses ${a.style === "concis" ? "courtes et directes" : "détaillées"}.`,
    a.gradedExercises.length
      ? `Exercices notés, AUCUNE aide sur le fond : ${a.gradedExercises.join(", ")}. Rediriger vers le cours.`
      : `Aucun exercice noté signalé.`,
  ].join("\n");

  const layer4 = patches.length ? patches.map((p, i) => `  v${i + 2} — ${p}`).join("\n") : "  (v1 : aucun correctif)";

  return {
    layers: [
      { id: 1, title: "Méthode pédagogique", who: "Fixe — le garde-fou", body: LAYER1_EZ },
      { id: 2, title: "Contenu du cours", who: "Extrait de vos fichiers", body: layer2 },
      { id: 3, title: "Vos règles", who: "Vos réponses", body: layer3 },
      { id: 4, title: "Correctifs validés", who: "Proposés par l'analyste, validés par vous", body: layer4 },
    ],
    prompt: [
      "## Couche 1 — Méthode pédagogique (fixe)",
      LAYER1_EZ,
      "## Couche 2 — Contenu du cours",
      layer2,
      "## Couche 3 — Règles du prof",
      layer3,
      "## Couche 4 — Correctifs validés",
      layer4,
    ].join("\n\n"),
  };
}

export function defaultAnswers(
  notions: { id: string; name: string; td: string }[],
  traps: string[],
  steps: string[]
): OnboardingAnswers {
  return {
    courseName: "Algorithmique et complexité",
    level: "Licence 2",
    institution: "Université Paris-Saclay",
    teacherName: "Mme Martin",
    studentCount: "120",
    examDate: "",
    files: [],
    notions: notions.map((n) => ({ ...n, enabled: true })),
    traps: traps.map((t) => ({ text: t, enabled: true })),
    solutionPolicy: "apres_indices",
    hintLevels: 3,
    mandatorySteps: steps.map((s, i) => ({ text: s, enabled: i < 3 })),
    notations:
      "OPT(i) pour la valeur optimale du sous-problème i ; T[i] pour le tableau ; on dit « sous-problème », pas « sous-cas » ; complexités en O(·) avec justification.",
    trapReaction: "contre_exemple",
    tone: "tu",
    style: "concis",
    gradedExercises: [],
    shareSessions: true,
    weeklyDigest: true,
  };
}

export function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32) || "cours"
  );
}
