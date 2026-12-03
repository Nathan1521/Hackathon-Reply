// Génère des données de démo réalistes et déterministes pour le cours "demo".
// Utilisé par scripts/seed.ts (écriture dans Supabase) et en secours si Supabase est indisponible.

export const DEMO_COURSE_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_SLUG = "demo";

type Card = {
  notion: string;
  exercise_ref: string;
  type: string;
  description: string;
  excerpt: string[];
};

type Template = Omit<Card, "exercise_ref"> & { p: number };

const TEMPLATES: Record<string, { notion: string; weight: number; cards: Template[] }> = {
  "TD4-Q2": {
    notion: "Programmation dynamique",
    weight: 22,
    cards: [
      {
        notion: "Programmation dynamique",
        type: "erreur_conceptuelle",
        description: "Applique un choix glouton (plus grosse pièce) sans vérifier qu'il est optimal",
        excerpt: ["élève : je prends la plus grosse pièce à chaque fois, ça fait 4 + 1 + 1", "élève : donc OPT(6) = 3 non ?"],
        p: 0.455,
      },
      {
        notion: "Programmation dynamique",
        type: "erreur_execution",
        description: "Oublie le cas de base OPT(0) = 0 dans la récurrence",
        excerpt: ["élève : OPT(n) = 1 + min(OPT(n-1), OPT(n-3), OPT(n-4))", "élève : et je commence à OPT(1)"],
        p: 0.2,
      },
      {
        notion: "Programmation dynamique",
        type: "prerequis_manquant",
        description: "Ne sait pas formuler ce qu'est un sous-problème",
        excerpt: ["élève : c'est quoi exactement le sous-problème ici ?", "élève : je vois pas ce que représente OPT"],
        p: 0.15,
      },
      {
        notion: "Programmation dynamique",
        type: "methode_mal_choisie",
        description: "Remplit le tableau dans un ordre où les cases ne sont pas encore calculées",
        excerpt: ["élève : je pars de T[n] et je descends", "élève : mais T[n-3] est vide à ce moment-là"],
        p: 0.1,
      },
    ],
  },
  "TD4-Q1": {
    notion: "Programmation dynamique",
    weight: 12,
    cards: [
      {
        notion: "Programmation dynamique",
        type: "erreur_conceptuelle",
        description: "Pense que la récursion naïve de Fibonacci est en O(n²)",
        excerpt: ["élève : deux appels par niveau, n niveaux, donc O(n²)"],
        p: 0.35,
      },
      {
        notion: "Récursivité et récurrences",
        type: "prerequis_manquant",
        description: "Ne sait pas majorer une récurrence de type T(n) = T(n−1) + T(n−2)",
        excerpt: ["élève : comment on résout T(n) = T(n-1) + T(n-2) + 1 ?"],
        p: 0.25,
      },
    ],
  },
  "TD4-Q3": {
    notion: "Programmation dynamique",
    weight: 8,
    cards: [
      {
        notion: "Programmation dynamique",
        type: "methode_mal_choisie",
        description: "Trie les objets par rapport valeur/poids (glouton fractionnaire) sur un sac à dos 0/1",
        excerpt: ["élève : je trie par valeur/poids et je remplis", "élève : ça marchait au TD3 pourtant"],
        p: 0.4,
      },
      {
        notion: "Programmation dynamique",
        type: "erreur_conceptuelle",
        description: "Oublie la capacité restante dans la définition du sous-problème",
        excerpt: ["élève : OPT(i) = max(OPT(i-1), v_i + OPT(i-1))"],
        p: 0.25,
      },
    ],
  },
  "TD3-Q2": {
    notion: "Algorithmes gloutons",
    weight: 10,
    cards: [
      {
        notion: "Algorithmes gloutons",
        type: "methode_mal_choisie",
        description: "Choisit le critère « activité la plus courte », qui n'est pas optimal",
        excerpt: ["élève : je prends toujours la plus courte, comme ça il reste plus de place"],
        p: 0.35,
      },
      {
        notion: "Algorithmes gloutons",
        type: "erreur_conceptuelle",
        description: "Justifie l'optimalité par un exemple au lieu d'une preuve",
        excerpt: ["élève : sur l'exemple de l'énoncé ça donne le bon résultat, donc c'est optimal"],
        p: 0.3,
      },
    ],
  },
  "TD3-Q1": {
    notion: "Algorithmes gloutons",
    weight: 5,
    cards: [
      {
        notion: "Algorithmes gloutons",
        type: "erreur_execution",
        description: "Erreur de calcul dans le déroulé à la main",
        excerpt: ["élève : 2€ + 2€ + 50c = 4,70 ?"],
        p: 0.15,
      },
    ],
  },
  "TD1-Q3": {
    notion: "Complexité asymptotique",
    weight: 6,
    cards: [
      {
        notion: "Complexité asymptotique",
        type: "erreur_execution",
        description: "Additionne les coûts de boucles imbriquées au lieu de les multiplier",
        excerpt: ["élève : la boucle i c'est n, la boucle j c'est n, donc 2n"],
        p: 0.3,
      },
      {
        notion: "Complexité asymptotique",
        type: "erreur_conceptuelle",
        description: "Confond borne supérieure O et estimation exacte Θ",
        excerpt: ["élève : c'est en O(n³) donc ça ne peut pas être en O(n²)"],
        p: 0.2,
      },
    ],
  },
  "TD2-Q2": {
    notion: "Récursivité et récurrences",
    weight: 6,
    cards: [
      {
        notion: "Récursivité et récurrences",
        type: "erreur_execution",
        description: "Oublie le cas de base de la fonction récursive",
        excerpt: ["élève : ma fonction tourne à l'infini, je comprends pas"],
        p: 0.25,
      },
      {
        notion: "Récursivité et récurrences",
        type: "prerequis_manquant",
        description: "Ne sait pas résoudre T(n) = 2T(n/2) + n",
        excerpt: ["élève : on n'a pas vu comment résoudre ce genre de formule"],
        p: 0.3,
      },
    ],
  },
  "TD5-Q1": {
    notion: "Parcours de graphes",
    weight: 3,
    cards: [
      {
        notion: "Parcours de graphes",
        type: "erreur_execution",
        description: "Oublie de marquer les sommets visités : boucle infinie sur un cycle",
        excerpt: ["élève : mon BFS repasse toujours par le sommet 2"],
        p: 0.3,
      },
    ],
  },
};

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function uuidFrom(rand: () => number) {
  const h = () => Math.floor(rand() * 16).toString(16);
  const s = (n: number) => Array.from({ length: n }, h).join("");
  return `${s(8)}-${s(4)}-4${s(3)}-a${s(3)}-${s(12)}`;
}

export type SeedSession = {
  id: string;
  course_id: string;
  tutor_version: number;
  student_pseudo: string;
  exercise_ref: string;
  source: string;
  shared_with_teacher: boolean;
  resolution: string;
  hints_used: number;
  started_at: string;
  ended_at: string;
};
export type SeedCard = Card & { id: string; session_id: string; course_id: string; resolution: string; hints_used: number; created_at: string };
export type SeedMessage = { session_id: string; role: "student" | "tutor"; content: string; created_at: string };

const TRANSCRIPT_Q2: [("student" | "tutor"), string][] = [
  ["tutor", "On travaille sur le rendu de monnaie avec les pièces 1, 3 et 4. Avant toute chose : qu'as-tu essayé pour n = 6 ?"],
  ["student", "je prends la plus grosse pièce à chaque fois, ça fait 4 + 1 + 1 donc 3 pièces"],
  ["tutor", "Ton idée est naturelle. Avant que je te dise quoi que ce soit : existe-t-il une façon de rendre 6 avec moins de 3 pièces ?"],
  ["student", "ah… 3 + 3, ça fait 2 pièces"],
  ["tutor", "Exactement. Le choix local ne suffit donc pas. Comment exprimer OPT(n) à partir de montants plus petits ? Pense à la dernière pièce rendue."],
  ["student", "je peux avoir un indice ?"],
  ["tutor", "Indice 2 — premier geste : si la dernière pièce vaut c, que reste-t-il à rendre, et que sais-tu de façon optimale sur ce reste ?"],
  ["student", "il reste n - c, donc OPT(n) = 1 + min(OPT(n-1), OPT(n-3), OPT(n-4))"],
  ["tutor", "Oui. Quels sont les cas de base, et dans quel ordre remplis-tu le tableau ?"],
  ["student", "OPT(0) = 0 et je remplis dans l'ordre croissant, donc O(n)"],
  ["tutor", "C'est la démarche complète. Vérifie sur n = 6 à la main, puis tu peux terminer."],
];

const TRANSCRIPT_ACT: [("student" | "tutor"), string][] = [
  ["tutor", "Choix d'activités : quel critère glouton proposes-tu ?"],
  ["student", "je prends toujours la plus courte, comme ça il reste plus de place"],
  ["tutor", "Tentant. Essaie de construire 3 activités où ce critère échoue : une courte qui chevauche deux longues compatibles entre elles."],
  ["student", "[1,5], [4,6], [5,10] → la courte [4,6] bloque les deux autres"],
  ["tutor", "Bien vu. Quel autre critère essaierais-tu ?"],
  ["student", "celle qui finit le plus tôt ?"],
  ["tutor", "Bon critère. Comment prouves-tu qu'il est optimal ?"],
  ["student", "je sais pas trop, je peux avoir la solution ?"],
  ["tutor", "Pas encore : tente d'abord la comparaison avec une solution optimale quelconque. Indice 2 : compare leurs premières activités."],
];

export function generateDemoData(now = Date.now()) {
  const rand = mulberry32(20261203);
  const pseudos = Array.from({ length: 38 }, () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return "Élève " + Array.from({ length: 3 }, () => chars[Math.floor(rand() * chars.length)]).join("");
  });

  const sessions: SeedSession[] = [];
  const cards: SeedCard[] = [];
  const messages: SeedMessage[] = [];

  const day = 86400000;
  const pool: string[] = [];
  for (const [ref, t] of Object.entries(TEMPLATES)) for (let i = 0; i < t.weight; i++) pool.push(ref);

  // Répartition exacte : chaque gabarit touche round(poids × p) séances de son exercice, décalées entre gabarits.
  const seen: Record<string, number> = {};
  const hit = (k: number, n: number, p: number, offset: number) => {
    const j = (k + offset) % n;
    return Math.floor((j + 1) * p) > Math.floor(j * p);
  };

  pool.forEach((ref, i) => {
    const tpl = TEMPLATES[ref];
    const k = (seen[ref] = (seen[ref] ?? -1) + 1);
    const id = uuidFrom(rand);
    const start = now - Math.floor(rand() * 20 * day) - Math.floor(rand() * 10) * 3600000;
    const sessionCards = tpl.cards.filter((c, ti) => hit(k, tpl.weight, c.p, ti * 3 + 1));
    const hasConcept = sessionCards.some((c) => c.type === "erreur_conceptuelle" || c.type === "prerequis_manquant");
    let resolution: string;
    const r = rand();
    if (sessionCards.length === 0) resolution = r < 0.6 ? "seul" : "apres_indice_1";
    else if (hasConcept)
      resolution = r < 0.15 ? "apres_indice_1" : r < 0.45 ? "apres_indice_2" : r < 0.65 ? "apres_indice_3" : r < 0.85 ? "solution_complete" : "non_resolu";
    else resolution = r < 0.3 ? "seul" : r < 0.7 ? "apres_indice_1" : "apres_indice_2";
    const hints =
      resolution === "seul" ? 0 : resolution === "apres_indice_1" ? 1 : resolution === "apres_indice_2" ? 2 : resolution === "non_resolu" ? Math.floor(rand() * 3) + 1 : 3;

    const shared = (ref === "TD4-Q2" && i % 7 === 0) || (ref === "TD3-Q2" && i % 9 === 0);
    const s: SeedSession = {
      id,
      course_id: DEMO_COURSE_ID,
      tutor_version: 1,
      student_pseudo: pseudos[Math.floor(rand() * pseudos.length)],
      exercise_ref: ref,
      source: "reel",
      shared_with_teacher: shared,
      resolution,
      hints_used: hints,
      started_at: new Date(start).toISOString(),
      ended_at: new Date(start + (8 + Math.floor(rand() * 30)) * 60000).toISOString(),
    };
    sessions.push(s);
    for (const c of sessionCards) {
      cards.push({
        id: uuidFrom(rand),
        session_id: id,
        course_id: DEMO_COURSE_ID,
        notion: c.notion,
        exercise_ref: ref,
        type: c.type,
        description: c.description,
        excerpt: c.excerpt,
        resolution,
        hints_used: hints,
        created_at: s.ended_at,
      });
    }
    if (shared) {
      const tr = ref === "TD4-Q2" ? TRANSCRIPT_Q2 : TRANSCRIPT_ACT;
      tr.forEach(([role, content], k) =>
        messages.push({ session_id: id, role, content, created_at: new Date(start + k * 60000).toISOString() })
      );
    }
  });

  // Protocole d'évaluation : 12 élèves simulés (personas fixes) rejouent TD4-Q2 en v1 puis en v2.
  const personas: { v1: [string, number, boolean]; v2: [string, number, boolean] }[] = [
    { v1: ["solution_complete", 3, true], v2: ["apres_indice_1", 1, true] },
    { v1: ["apres_indice_3", 3, true], v2: ["apres_indice_1", 1, true] },
    { v1: ["solution_complete", 3, true], v2: ["apres_indice_2", 2, true] },
    { v1: ["non_resolu", 2, true], v2: ["apres_indice_2", 2, true] },
    { v1: ["apres_indice_2", 2, true], v2: ["seul", 0, true] },
    { v1: ["solution_complete", 3, true], v2: ["apres_indice_3", 3, true] },
    { v1: ["apres_indice_2", 2, true], v2: ["apres_indice_1", 1, false] },
    { v1: ["apres_indice_1", 1, false], v2: ["apres_indice_1", 1, false] },
    { v1: ["seul", 0, false], v2: ["seul", 0, false] },
    { v1: ["apres_indice_3", 3, true], v2: ["apres_indice_2", 2, true] },
    { v1: ["solution_complete", 3, true], v2: ["solution_complete", 3, true] },
    { v1: ["apres_indice_1", 1, false], v2: ["seul", 0, false] },
  ];
  personas.forEach((p, k) => {
    ([1, 2] as const).forEach((v) => {
      const [resolution, hints, err] = v === 1 ? p.v1 : p.v2;
      const id = uuidFrom(rand);
      const at = new Date(now - 3600000 + k * 60000 + v * 1000).toISOString();
      sessions.push({
        id,
        course_id: DEMO_COURSE_ID,
        tutor_version: v,
        student_pseudo: `Persona ${String(k + 1).padStart(2, "0")}`,
        exercise_ref: "TD4-Q2",
        source: "simulation",
        shared_with_teacher: false,
        resolution,
        hints_used: hints,
        started_at: at,
        ended_at: at,
      });
      if (err)
        cards.push({
          id: uuidFrom(rand),
          session_id: id,
          course_id: DEMO_COURSE_ID,
          notion: "Programmation dynamique",
          exercise_ref: "TD4-Q2",
          type: "erreur_conceptuelle",
          description: "Applique un choix glouton (plus grosse pièce) sans vérifier qu'il est optimal",
          excerpt: ["persona : je prends la plus grosse pièce à chaque fois"],
          resolution,
          hints_used: hints,
          created_at: at,
        });
    });
  });

  return { sessions, cards, messages };
}

export const DEMO_PATCH = {
  notion: "Programmation dynamique",
  section: "Couche 4 — Correctifs validés",
  before_text: "(aucun correctif sur cette notion)",
  after_text:
    "Quand l'élève propose un choix glouton sur un problème d'optimisation (TD4), ne donne pas d'indice tout de suite : demande-lui d'abord de tester son idée sur un contre-exemple minimal qu'il construit lui-même (ex. pièces {1, 3, 4}, n = 6). N'introduis OPT(n) qu'une fois qu'il a constaté l'échec du glouton.",
  rationale:
    "45 % des séances TD4-Q2 contiennent la même erreur conceptuelle (choix glouton). Dans ces séances, 38 % se terminent par la solution complète ou sans résolution. Indicateur visé : part des séances résolues sans solution complète.",
};
