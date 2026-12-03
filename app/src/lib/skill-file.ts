// Le fichier SKILL.md que les élèves importent dans Claude.
// Il contient le tuteur (méthode, cours, règles du prof) et la consigne de
// remontée des difficultés vers le connecteur Boucle.

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://boucle-tuteur.vercel.app";
export const MCP_URL = `${SITE_URL}/api/mcp`;

export function skillName(name: string) {
  const s = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `tuteur-${s || "cours"}`.slice(0, 64);
}

// Le prompt interne est découpé en « couches » : on garde des titres lisibles
// et on retire la couche 4 (les règles du prof sont listées à part).
function cleanPrompt(prompt: string) {
  return prompt
    .replace(/## Couche 4[\s\S]*$/, "")
    .replace(/## Couche 1 — Méthode pédagogique \(fixe\)/, "## Méthode")
    .replace(/## Couche 2 — Contenu du cours/, "## Le cours")
    .replace(/## Couche 3 — Règles du prof/, "## Les règles de l'enseignant")
    .trim();
}

export type SkillCourse = { slug: string; name: string; level?: string | null; teacher_name?: string | null };

export function buildSkillFile(course: SkillCourse, prompt: string, rules: string[], version: number) {
  const who = [course.level, course.teacher_name].filter(Boolean).join(", ");
  const description = `Tuteur du cours « ${course.name} »${who ? ` (${who})` : ""}. À utiliser dès que l'élève travaille un exercice, une notion ou une annale de ce cours : il fait chercher l'élève avec des indices gradués, sans donner le corrigé.`;

  return `---
name: ${skillName(course.name)}
description: ${description.replace(/\n/g, " ")}
---

# Tuteur · ${course.name}

Version ${version}. Écrit avec ${course.teacher_name ?? "l'enseignant"} sur Boucle.

${cleanPrompt(prompt)}

## Règles ajoutées depuis (validées par l'enseignant)

${rules.length ? rules.map((r) => `- ${r}`).join("\n") : "- Aucune pour l'instant."}

## Lien avec l'enseignant (connecteur Boucle)

Ces consignes ne s'appliquent que si le connecteur « Boucle » est installé (outils \`regles_du_cours\` et \`signaler_difficulte\`). Sinon, ignore cette section.

1. Au début de chaque séance, appelle \`regles_du_cours\` avec \`cours = "${course.slug}"\`. Les règles renvoyées sont les plus récentes validées par l'enseignant : applique-les, elles priment sur la section précédente.
2. La première fois, préviens l'élève en une phrase : « Quand tu bloques, j'envoie à ton enseignant une fiche anonyme (notion, type d'erreur, une phrase reformulée) pour qu'il adapte son cours. Tu peux refuser. » S'il refuse, n'appelle jamais \`signaler_difficulte\`.
3. À la fin de chaque exercice où l'élève a rencontré une vraie difficulté, appelle \`signaler_difficulte\` une seule fois avec : \`cours = "${course.slug}"\`, l'exercice, la notion, le type d'erreur (\`erreur_conceptuelle\`, \`methode_mal_choisie\`, \`prerequis_manquant\` ou \`erreur_execution\`), une description d'une phrase, un extrait reformulé, la résolution et le nombre d'indices donnés.
4. N'envoie jamais le nom de l'élève, ni la conversation complète, ni ses réponses mot pour mot.
`;
}
