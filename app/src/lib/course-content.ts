// Contenu pédagogique du cours de démo (Algorithmique et complexité, L2).
// Sert à : l'analyse simulée des fichiers à l'onboarding, le tuteur élève, la génération des données de démo.

export type ErrorType =
  | "methode_mal_choisie"
  | "erreur_conceptuelle"
  | "prerequis_manquant"
  | "erreur_execution";

export type Resolution =
  | "seul"
  | "apres_indice_1"
  | "apres_indice_2"
  | "apres_indice_3"
  | "solution_complete"
  | "non_resolu";

export const ERROR_TYPES: { id: ErrorType; label: string; short: string; color: string }[] = [
  { id: "erreur_conceptuelle", label: "Erreur conceptuelle", short: "Conceptuelle", color: "#B4531F" },
  { id: "methode_mal_choisie", label: "Méthode mal choisie", short: "Méthode", color: "#C08A2B" },
  { id: "prerequis_manquant", label: "Prérequis manquant", short: "Prérequis", color: "#5B6FA8" },
  { id: "erreur_execution", label: "Erreur d'exécution", short: "Exécution", color: "#8A8880" },
];

export const RESOLUTIONS: { id: Resolution; label: string }[] = [
  { id: "seul", label: "Seul" },
  { id: "apres_indice_1", label: "Après indice 1" },
  { id: "apres_indice_2", label: "Après indice 2" },
  { id: "apres_indice_3", label: "Après indice 3" },
  { id: "solution_complete", label: "Solution complète" },
  { id: "non_resolu", label: "Non résolu" },
];

export const typeLabel = (t: string) => ERROR_TYPES.find((e) => e.id === t)?.label ?? t;
export const typeColor = (t: string) => ERROR_TYPES.find((e) => e.id === t)?.color ?? "#8A8880";
export const resolutionLabel = (r: string) => RESOLUTIONS.find((e) => e.id === r)?.label ?? r;

export type Notion = {
  id: string;
  name: string;
  td: string;
  methods: string[];
};

export const DEMO_NOTIONS: Notion[] = [
  {
    id: "complexite",
    name: "Complexité asymptotique",
    td: "TD1",
    methods: ["Compter les opérations élémentaires", "Majorer par la boucle dominante", "Notations O, Θ, Ω"],
  },
  {
    id: "recursivite",
    name: "Récursivité et récurrences",
    td: "TD2",
    methods: ["Identifier cas de base et appel récursif", "Écrire la récurrence de coût", "Arbre des appels"],
  },
  {
    id: "glouton",
    name: "Algorithmes gloutons",
    td: "TD3",
    methods: ["Définir le critère de choix", "Prouver par échange", "Chercher un contre-exemple"],
  },
  {
    id: "pd",
    name: "Programmation dynamique",
    td: "TD4",
    methods: ["Définir le sous-problème OPT(i)", "Écrire la récurrence", "Fixer les cas de base", "Remplir le tableau dans le bon ordre"],
  },
  {
    id: "graphes",
    name: "Parcours de graphes",
    td: "TD5",
    methods: ["Choisir BFS ou DFS", "Marquer les sommets visités", "Analyser en O(V + E)"],
  },
];

export const DEMO_TRAPS = [
  "Appliquer un choix glouton à un problème qui demande la programmation dynamique",
  "Oublier les cas de base de la récurrence (OPT(0), valeurs impossibles)",
  "Confondre O(n²) et O(2ⁿ) sur une récursion naïve",
  "Remplir le tableau dans un ordre où les sous-problèmes ne sont pas encore calculés",
  "Oublier de marquer les sommets visités dans un parcours",
];

export const DEMO_MANDATORY_STEPS = [
  "Définir le sous-problème en une phrase avant toute formule",
  "Écrire la récurrence avant de coder",
  "Donner et justifier la complexité finale",
  "Vérifier sur un petit exemple à la main",
];

export type Exercise = {
  ref: string;
  notion: string; // notion id
  title: string;
  statement: string;
  hints: [string, string, string];
  solution: string;
  // Réponses du tuteur déclenchées par des mots-clés : pièges (fiche d'erreur) et progrès.
  traps: { keywords: string[]; reply: string; type: ErrorType; description: string }[];
  progress: { keywords: string[]; reply: string; final?: boolean }[];
};

export const EXERCISES: Exercise[] = [
  {
    ref: "TD4-Q2",
    notion: "pd",
    title: "Rendu de monnaie",
    statement:
      "On dispose de pièces de valeurs 1, 3 et 4 (en quantité illimitée). On veut rendre une somme n avec le moins de pièces possible.\n\n(a) Donner le nombre minimal de pièces pour n = 6.\n(b) Écrire une récurrence pour OPT(n), le nombre minimal de pièces pour rendre n.\n(c) En déduire un algorithme et sa complexité.",
    hints: [
      "Direction : avant de chercher une formule, demande-toi si « prendre la plus grosse pièce possible » donne toujours l'optimum. Teste-le sur n = 6.",
      "Premier geste : regarde la **dernière** pièce rendue. Si c'est une pièce de valeur c, que reste-t-il à rendre, et que sais-tu de façon optimale sur ce reste ?",
      "Première ligne : OPT(n) = 1 + min( OPT(n − c) ) pour c ∈ {1, 3, 4} et c ≤ n. Il te reste les cas de base et l'ordre de calcul.",
    ],
    solution:
      "**Ce qu'on cherche** : une formule qui exprime OPT(n) à partir de plus petits montants.\n\n**Comment on trouve l'idée** : le glouton échoue (6 = 4 + 1 + 1, soit 3 pièces, alors que 6 = 3 + 3, soit 2 pièces). On ne peut donc pas décider la première pièce « localement » : on essaie toutes les dernières pièces possibles.\n\n**Solution rédigée**\n- OPT(0) = 0.\n- Pour n ≥ 1 : OPT(n) = 1 + min { OPT(n − c) : c ∈ {1, 3, 4}, c ≤ n }.\n- On remplit un tableau T[0..n] dans l'ordre croissant : chaque case utilise des cases déjà calculées.\n- (a) T = 0, 1, 2, 1, 1, 2, 2 → OPT(6) = 2.\n\n**Complexité** : n cases × 3 pièces = O(n) en temps, O(n) en mémoire.\n\n**Pièges** : appliquer le glouton ; oublier OPT(0) ; remplir le tableau dans le désordre.",
    traps: [
      {
        keywords: ["plus grand", "plus grosse", "plus gros", "glouton", "4 + 1 + 1", "4+1+1", "3 pièces", "trois pièces", "le max"],
        reply:
          "Ton idée est naturelle : prendre la plus grosse pièce à chaque étape. Avant que je te dise quoi que ce soit, vérifie-la toi-même : pour n = 6, est-ce qu'il existe une façon de rendre la monnaie avec **moins** de pièces que ce que donne ton choix ?",
        type: "erreur_conceptuelle",
        description: "Applique un choix glouton (plus grosse pièce) sans vérifier qu'il est optimal",
      },
      {
        keywords: ["n/4", "n / 4", "diviser par 4", "modulo"],
        reply:
          "Une formule fermée serait élégante, mais elle suppose encore qu'on prend d'abord des 4. Essaie-la sur n = 6 : que donne-t-elle, et est-ce l'optimum ?",
        type: "methode_mal_choisie",
        description: "Cherche une formule fermée au lieu d'une récurrence sur les sous-problèmes",
      },
      {
        keywords: ["opt(n-1) + opt", "opt(n−1) + opt", "somme des opt"],
        reply:
          "Tu combines plusieurs sous-problèmes par une somme. Pose-toi la question : quand je rends n, combien de pièces je choisis à la **dernière** étape ? Une seule. Donc combien de sous-problèmes faut-il regarder à chaque fois ?",
        type: "erreur_conceptuelle",
        description: "Combine les sous-problèmes par une somme au lieu d'un minimum",
      },
    ],
    progress: [
      {
        keywords: ["3 + 3", "3+3", "2 pièces", "deux pièces", "= 2"],
        reply:
          "Exactement : 6 = 3 + 3, soit 2 pièces, alors que le choix « plus grosse pièce » en donne 3. Le choix local ne suffit donc pas.\n\nQuestion suivante : comment exprimer OPT(n) à partir de montants plus petits ? Pense à la dernière pièce rendue.",
      },
      {
        keywords: ["min", "minimum"],
        reply:
          "Oui, c'est un minimum sur les choix possibles de la dernière pièce. Écris la formule complète, puis dis-moi : quels sont les cas de base ?",
      },
      {
        keywords: ["opt(0)", "opt (0)", "cas de base", "= 0"],
        reply:
          "Bien : OPT(0) = 0. Dernière étape : dans quel ordre remplir le tableau, et quelle est la complexité ?",
      },
      {
        keywords: ["o(n)", "linéaire", "croissant"],
        reply:
          "C'est ça : on remplit T[0..n] par ordre croissant, chaque case coûte 3 comparaisons, donc O(n). Tu as fait la démarche complète. Vérifie sur n = 6 à la main pour t'en convaincre, puis tu peux terminer la séance.",
        final: true,
      },
    ],
  },
  {
    ref: "TD4-Q1",
    notion: "pd",
    title: "Fibonacci et mémoïsation",
    statement:
      "On définit F(0) = 0, F(1) = 1 et F(n) = F(n − 1) + F(n − 2).\n\n(a) Quelle est la complexité de l'algorithme récursif naïf ?\n(b) Proposer un algorithme en O(n).",
    hints: [
      "Direction : dessine l'arbre des appels pour F(5). Combien de fois calcules-tu F(2) ?",
      "Premier geste : le nombre d'appels vérifie lui-même une récurrence proche de Fibonacci. Que peux-tu en déduire sur sa croissance ?",
      "Première ligne : on stocke chaque F(i) dans un tableau T, et T[i] = T[i − 1] + T[i − 2] pour i de 2 à n.",
    ],
    solution:
      "**Ce qu'on cherche** : pourquoi le naïf est lent, et comment éviter les recalculs.\n\n**Idée** : l'arbre des appels recalcule les mêmes valeurs ; le nombre d'appels croît comme F(n), donc exponentiellement (≈ 1,618ⁿ).\n\n**Solution** : tableau T[0..n], T[0] = 0, T[1] = 1, puis T[i] = T[i − 1] + T[i − 2]. Temps O(n), mémoire O(n) (ou O(1) en gardant deux variables).\n\n**Pièges** : croire que le naïf est en O(n²) ; oublier les deux cas de base.",
    traps: [
      {
        keywords: ["o(n²)", "o(n^2)", "n²", "n^2", "quadratique"],
        reply:
          "Regarde l'arbre des appels de F(5) : chaque appel en déclenche deux. Combien d'appels au total, approximativement, quand n augmente de 1 ?",
        type: "erreur_conceptuelle",
        description: "Confond la complexité de la récursion naïve (exponentielle) avec O(n²)",
      },
    ],
    progress: [
      {
        keywords: ["exponentiel", "2^n", "2ⁿ", "1,6", "1.6", "phi"],
        reply: "Oui, c'est exponentiel. Comment éviter de recalculer les mêmes valeurs ?",
      },
      {
        keywords: ["tableau", "mémo", "memo", "stocker", "cache"],
        reply:
          "C'est l'idée de la mémoïsation. Écris la boucle et donne la complexité ; bonus : peux-tu descendre à O(1) en mémoire ?",
        final: true,
      },
    ],
  },
  {
    ref: "TD3-Q2",
    notion: "glouton",
    title: "Choix d'activités",
    statement:
      "On a n activités, chacune avec une heure de début et de fin. On veut en choisir le plus possible sans chevauchement.\n\n(a) Proposer un critère glouton.\n(b) Prouver qu'il est optimal.",
    hints: [
      "Direction : plusieurs critères semblent naturels (plus courte, commence le plus tôt, finit le plus tôt). Cherche un contre-exemple pour chacun.",
      "Premier geste : prends le critère « finit le plus tôt ». Compare-le à une solution optimale quelconque sur la première activité choisie.",
      "Première ligne : soit O une solution optimale et a₁ l'activité qui finit le plus tôt. On peut remplacer la première activité de O par a₁ sans créer de chevauchement…",
    ],
    solution:
      "**Critère** : choisir l'activité qui finit le plus tôt, puis recommencer sur celles compatibles.\n\n**Preuve par échange** : dans une solution optimale O, remplacer la première activité par a₁ (qui finit au plus tard au même moment) garde une solution valide de même taille. Par récurrence, le glouton est optimal.\n\n**Complexité** : tri en O(n log n).\n\n**Piège** : choisir la plus courte (contre-exemple facile).",
    traps: [
      {
        keywords: ["plus courte", "plus court", "durée"],
        reply:
          "Le critère « plus courte » est tentant. Essaie de construire 3 activités où il échoue : une courte qui chevauche deux longues compatibles entre elles.",
        type: "methode_mal_choisie",
        description: "Choisit le critère « activité la plus courte », qui n'est pas optimal",
      },
    ],
    progress: [
      {
        keywords: ["finit le plus tôt", "fin la plus tôt", "termine le plus tôt", "date de fin"],
        reply: "Bon critère. Comment prouves-tu qu'il est optimal ? Pense à comparer avec une solution optimale quelconque.",
      },
      {
        keywords: ["échange", "echange", "remplacer"],
        reply: "C'est l'argument d'échange. Rédige-le proprement et donne la complexité, et tu as fini.",
        final: true,
      },
    ],
  },
];

export const getExercise = (ref: string) => EXERCISES.find((e) => e.ref === ref) ?? EXERCISES[0];
export const notionName = (id: string) => DEMO_NOTIONS.find((n) => n.id === id)?.name ?? id;
