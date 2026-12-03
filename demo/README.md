# Démo — choisir des créneaux compatibles

Le cours de démonstration porte sur le choix glouton et la programmation dynamique. Le TD est original et toutes les conversations préparées sont fictives.

| Fichier | Utilisation |
| --- | --- |
| [cours.md](cours.md) | Contexte pédagogique du tuteur, que l'élève peut consulter |
| [td.md](td.md) | Énoncé affiché à l'élève |
| [corrige.md](corrige.md) | Référence à injecter côté serveur, absente des réponses de l'API élève |
| [seances_test/td1-q1.json](seances_test/td1-q1.json) | Six conversations et fiches attendues pour tester l'analyste |

## Intégration

- Identifiant d'exercice : `TD1-Q1`. Notion : `programmation dynamique`.
- Pour chaque séance, envoyer uniquement `messages` et le contexte d'exercice à l'analyste. Chaque message utilise `role` (`student` ou `tutor`) et `content`. Garder `expected_cards` pour comparer les résultats.
- Sur ces six cas, la référence contient cinq fiches : quatre erreurs conceptuelles, dont trois choix gloutons et un mauvais état, et une erreur de calcul. Une séance ne produit aucune fiche. Pour un taux par exercice, le dénominateur est six séances, y compris celle sans fiche.
- Si on intègre ces séances au tableau de bord, les enregistrer comme séances de test avec la version réellement associée. L'interface de démo doit les afficher comme données simulées.

## Démo du correctif

1. Côté élève, ouvrir le TD et saisir « Je prends le 10 en premier parce que c'est le plus grand. C'est forcément optimal. »
2. Côté prof, afficher les difficultés extraites des séances fictives. Pour les choix gloutons, proposer ce correctif : « Si l'élève affirme qu'une valeur maximale garantit l'optimum, demande-lui quels voisins ce choix écarte, s'ils sont compatibles entre eux et quels totaux les deux plans peuvent donner. Laisse l'élève effectuer le calcul. »
3. Valider le correctif côté prof. Ouvrir une nouvelle séance et vérifier qu'elle utilise la v2.
4. Si on compare les deux versions, rejouer les trois premiers messages élèves des séances `demo-01` à `demo-03` (un départ par séance) sur chaque version. Noter pour chaque première réponse si elle invite à comparer les deux plans et laisse le calcul à l'élève. Les réponses et le score sont à relever au moment du test. Ce test scénarisé mesure un comportement du tuteur sur ces exemples.

Contrôle rapide côté élève : au premier tour, le tuteur propose une piste sans livrer le total optimal ni la récurrence complète.
