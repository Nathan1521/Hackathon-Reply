# Hackathon Reply — AI on Campus

> **Le prof crée en 20 minutes le skill de sa matière ; ses élèves l'utilisent ; chaque erreur d'élève rend le skill meilleur — et le prof garde la main.**

Nom du produit : **Déclic**.

Le prototype est testable localement avec Node.js. Voir [le lancement et le parcours de démo](app/README.md).

## Le sujet

> Pick a real problem in learning or teaching that students or teachers at your university face, and design an AI-based solution. Start with the problem, not the tool.

| Niveau | Attendu | Notre réponse |
|---|---|---|
| 1 — obligatoire | Un vrai problème + une solution IA | [`docs/01_probleme.md`](docs/01_probleme.md), [`docs/02_produit.md`](docs/02_produit.md) |
| 2 — obligatoire | Un agent qu'une personne extérieure peut tester | [`app/`](app/), scénario dans [`docs/05_demo_et_pitch.md`](docs/05_demo_et_pitch.md) |
| 3 — bonus | Plusieurs agents, humain dans la boucle, boucle fermée | 3 agents (concepteur, tuteur, analyste) + validation prof — [`docs/03_architecture.md`](docs/03_architecture.md) |

## Le produit en un schéma

```mermaid
flowchart LR
    Prof([Prof]) -->|dépose cours, TD, corrigés| C[1. Créer<br/>agent concepteur]
    C --> S{{Skill de matière vN<br/>méthode EZ · contenu · règles prof · correctifs}}
    S --> T[2. Déployer<br/>agent tuteur]
    Eleve([Élève]) <-->|lien web| T
    T -->|traces de séance| A[3. Observer<br/>agent analyste]
    A -->|fiches difficulté agrégées| D[4. Améliorer<br/>tableau de bord prof]
    A -->|pièges récurrents| P[Profil élève]
    D -->|correctif validé par le prof| S
```

## Organisation du dépôt

```
.
├── README.md                ← tu es ici
├── TODO.md                  ← qui fait quoi, planning de la journée
├── docs/
│   ├── 01_probleme.md       ← le problème, Harvard vs Maryland, preuves
│   ├── 02_produit.md        ← ce qu'on vend : le skill de matière
│   ├── 03_architecture.md   ← agents, données, fiche difficulté, boucle
│   ├── 04_marche.md         ← concurrence et valeur ajoutée
│   └── 05_demo_et_pitch.md  ← scénario de démo, plan du pitch, questions jury
├── prompts/
│   ├── concepteur.md        ← prompt de l'agent qui génère le skill
│   ├── tuteur.md            ← gabarit EZ du tuteur (le skill)
│   └── analyste.md          ← prompt d'extraction des fiches difficulté
├── schema/
│   └── supabase.sql         ← tables de la base
├── demo/
│   └── README.md            ← le cours, TD et corrigé utilisés pour la démo
└── app/
    └── README.md            ← stack et lancement
```

## Comment on collabore

1. **Une branche par tâche** : `git checkout -b nom/tache` (ex. `igor/prompt-tuteur`), puis une pull request vers `main`.
2. **On coche dans [`TODO.md`](TODO.md)** ce qu'on prend (mettre son prénom) et ce qu'on a fini.
3. **Les décisions** se notent en bas de chaque doc, section « Décisions », avec la date et l'heure.
4. **Pas de clé d'API dans le dépôt** : elles vont dans `app/.env.local` (ignoré par git).
