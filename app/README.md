# App

## Stack

- Next.js (App Router), déployé sur Vercel
- Supabase (base + authentification) — schéma dans `../schema/supabase.sql`
- API d'un LLM (clé dans `.env.local`, jamais dans le dépôt)

## Pages

| Route | Pour qui | Contenu |
|---|---|---|
| `/t/[courseId]` | Élève | Chat avec le tuteur (version publiée) |
| `/prof/[courseId]` | Prof | Version du skill, test en mode élève, publication |
| `/prof/[courseId]/dashboard` | Prof | Erreurs agrégées par notion/type, correctifs proposés, avant/après |

## Routes API

- `POST /api/chat` — un tour de conversation (charge le prompt de la version + TD + corrigé)
- `POST /api/analyze` — fin de séance : extraction des fiches difficulté
- `POST /api/patch` — propose un correctif pour une notion
- `POST /api/patch/accept` — crée la version suivante du skill

## Variables d'environnement

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
LLM_API_KEY=
```

## Lancer en local

```bash
npm install
npm run dev
```
