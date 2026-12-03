# 03 — Architecture technique

## Stack proposée (rapide pour une journée)

- **Front + API** : Next.js, déployé sur Vercel
- **Base + authentification** : Supabase (Postgres)
- **Modèle** : API d'un LLM (Claude ou autre — le sujet accepte n'importe quel modèle)
- **Pas de recherche vectorielle** : un TD et son corrigé tiennent dans le contexte du modèle

## Vue d'ensemble

```mermaid
flowchart TB
    subgraph Prof
        P([Prof])
        D[Tableau de bord<br/>agrégé, avant/après]
        V[Validation du correctif]
    end
    subgraph Socle["Base partagée (Supabase)"]
        TV[(tutor_versions)]
        M[(materials<br/>corrigés cachés)]
        S[(sessions + messages)]
        F[(difficulty_cards)]
        PA[(patches)]
    end
    subgraph Agents
        C[Agent concepteur]
        T[Agent tuteur]
        A[Agent analyste]
    end
    E([Élève])
    PR[Profil élève]

    P --> C --> TV
    C --> M
    TV --> T
    M --> T
    E <--> T
    T --> S --> A
    A --> F --> D
    F --> PR
    A --> PA --> V
    D --> V
    V -->|nouvelle version| TV
```

## Les trois agents

### 1. Agent concepteur
- **Entrée** : fichiers du prof (cours, TD, corrigés).
- **Étapes** : extrait notions, méthodes et pièges → pose 5 questions au prof → remplit le gabarit EZ.
- **Sortie** : `tutor_versions` v1.
- Prompt : [`../prompts/concepteur.md`](../prompts/concepteur.md)

Les 5 questions au prof :
1. L'élève peut-il obtenir la solution complète, et à quelles conditions ?
2. Combien de niveaux d'indices (direction → premier geste → première ligne) ?
3. Quelles méthodes ou étapes ne doivent jamais être sautées ?
4. Quelles notations et quel vocabulaire imposer ?
5. Quels pièges classiques de l'examen faut-il surveiller ?

### 2. Agent tuteur
- **Contexte** : prompt système de la version publiée + TD en cours + son corrigé.
- Le corrigé sert de **référence pour vérifier**, il n'est jamais recopié à l'élève.
- Chaque séance enregistre la version du tuteur utilisée (indispensable pour l'avant/après).
- Prompt : [`../prompts/tuteur.md`](../prompts/tuteur.md)

### 3. Agent analyste
- **Déclenchement** : fin de séance (ou toutes les N réponses).
- **Sortie** : fiches difficulté en JSON imposé (sortie structurée), stockées dans `difficulty_cards`.
- **Correctifs** : quand une notion dépasse un seuil (ex. 30 % des séances avec une erreur conceptuelle), il propose une modification ciblée d'une section du prompt (« avant → après »).
- Prompt : [`../prompts/analyste.md`](../prompts/analyste.md)

## La fiche difficulté

```json
{
  "notion": "programmation dynamique",
  "exercice": "TD4-Q2",
  "type": "erreur_conceptuelle",
  "description": "confond sous-structure optimale et choix glouton",
  "extrait": ["élève : je prends le plus grand à chaque étape..."],
  "resolution": "apres_indice_2",
  "nb_indices": 2
}
```

- `type` ∈ `methode_mal_choisie` · `erreur_conceptuelle` · `prerequis_manquant` · `erreur_execution`
- `resolution` ∈ `seul` · `apres_indice_1` · `apres_indice_2` · `apres_indice_3` · `solution_complete` · `non_resolu`

## Mesure avant/après

Pour une notion donnée, on compare deux versions du tuteur sur :
- le taux de séances avec une `erreur_conceptuelle` ;
- le nombre moyen d'indices ;
- le taux de résolution sans `solution_complete`.

Δ = taux(v1) − taux(v2). Avec peu d'élèves : un **indicateur**, pas une preuve statistique.

## Vie privée

- Identifiants élèves pseudonymisés.
- Le tableau de bord ne lit que des agrégats ; les extraits sont anonymisés.
- Une séance individuelle n'est lisible par le prof que si `sessions.shared_with_teacher = true`.

## Décisions

- 
