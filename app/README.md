# Boucle — l'app

En ligne : **https://boucle-tuteur.vercel.app**

| Route | Contenu |
|---|---|
| `/` | Pour qui, à quoi ça sert, les 5 étapes |
| `/onboarding` | Le prof crée son tuteur : cours → documents → pédagogie (4 questions) → aperçu du SKILL.md et test → publication et partage |
| `/prof/[slug]` | Tableau de bord : vue d'ensemble, erreurs remontées (en direct), élèves, skill (SKILL.md, amélioration proposée, partage, historique) |
| `/api/skill/[slug]` | Le skill du cours en .zip prêt à importer dans Claude (`?md=1` pour le SKILL.md brut) |
| `/api/mcp` | Connecteur MCP « Boucle » : outils `regles_du_cours` et `signaler_difficulte` |

Pas d'espace élève : l'élève utilise le skill dans son propre Claude. Le choix et la stack sont expliqués dans `../docs/06_stack_connecteur.md`.

Démo prête : `/prof/demo`. « Réinitialiser la démo » (onglet Skill) remet la règle proposée en attente et efface les fiches arrivées par Claude.

## Stack

- Next.js 16 (App Router), Tailwind 4, motion, lenis, déployé sur Vercel (projet `boucle-tuteur`)
- Supabase (projet `hackathon-reply`, eu-west-3) : courses, materials, tutor_versions, sessions, messages, difficulty_cards, patches
- Connecteur MCP écrit à la main (JSON-RPC sur HTTP, sans état), dans `src/app/api/mcp/route.ts`
- Le test du tuteur dans l'onboarding est **scripté** (`src/lib/tutor-engine.ts`) : pas de clé d'API LLM. Le vrai tuteur, c'est Claude avec le skill.

## Lancer en local

```bash
npm install
npm run dev
```

`.env.local` (non versionné) :

```
NEXT_PUBLIC_SUPABASE_URL=https://zkeyboazkiotfmezripr.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<clé publishable Supabase>
```

## Réinitialiser les données de démo

```bash
node --env-file=.env.local scripts/seed.ts
```

## Limites assumées (démo hackathon)

- Accès anon ouvert en lecture/écriture (RLS permissive) et connecteur sans authentification : aucune donnée réelle d'élève. En production : un jeton par cours dans l'URL du connecteur, et Supabase Auth côté prof.
- L'analyse des fichiers à l'onboarding affiche l'extraction du pack Algorithmique L2, quels que soient les fichiers déposés.
- Les règles proposées sont pré-écrites pour la démo ; en production, elles sont rédigées par un agent à partir des fiches.
