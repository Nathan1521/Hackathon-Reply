# Boucle — l'app

En ligne : **https://boucle-tuteur.vercel.app**

| Route | Pour qui | Contenu |
|---|---|---|
| `/` | Tout le monde | Ce qu'on vend : skill de matière, lien élève, tableau de bord |
| `/onboarding` | Prof | Création du skill en 7 étapes : cours → documents → aide → méthode → cadre → test en mode élève → publication |
| `/t/[slug]` | Élève | Tuteur (indices gradués, corrigé jamais montré), fin de séance avec partage volontaire, profil d'erreurs |
| `/prof/[slug]` | Prof | Vue d'ensemble, fiches erreurs, élèves (pseudonymisés), rapport imprimable, correctifs v1 → v2 avec mesure, skill et intégrations |

Démo prête : `/prof/demo` (72 séances sur 3 semaines) et `/t/demo`.
Dans l'onglet Correctifs, « Réinitialiser la démo » remet le correctif en attente et efface les séances jouées en direct.

## Stack

- Next.js 16 (App Router), Tailwind 4, déployé sur Vercel (projet `boucle-tuteur`)
- Supabase (projet `hackathon-reply`, eu-west-3) — tables : courses, materials, tutor_versions, sessions, messages, difficulty_cards, patches
- Tuteur et analyse **simulés** (réponses scriptées par exercice dans `src/lib/course-content.ts`) : pas de clé d'API LLM, démo fiable. En production, `src/lib/tutor-engine.ts` est remplacé par un appel LLM avec le prompt généré par `src/lib/skill.ts`.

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

- Accès anon ouvert en lecture/écriture (RLS permissive) : aucune donnée réelle d'élève. À remplacer par Supabase Auth + politiques par cours.
- L'analyse des fichiers à l'onboarding affiche l'extraction du pack Algorithmique L2, quels que soient les fichiers déposés.
- La mesure avant/après repose sur 12 élèves simulés (mêmes personas en v1 et v2) : indicateur reproductible, pas preuve statistique.
