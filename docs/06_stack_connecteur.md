# Le skill est public, les erreurs remontent : comment ça marche

## Le choix

Le skill est **visible et libre**. L'élève le télécharge et l'importe dans son propre Claude.

Pourquoi :

- Un skill importé dans Claude est lisible par l'élève, de toute façon. Le cacher demanderait notre propre plateforme de chat et une clé d'API payée par l'école.
- Un élève qui veut tricher n'a pas besoin de nous : il demande la réponse à n'importe quelle IA. Notre tuteur ne change rien pour lui.
- L'IA est déjà là, les élèves l'utilisent. Notre rôle : qu'ils l'utilisent **pour apprendre**, avec la méthode et les pièges de leur prof. Le skill est une ressource gratuite, comme un poly.
- Les corrigés restent chez le prof : le skill contient la méthode, les notions et les pièges, pas les solutions.

## La stack, en une phrase

**Un skill** (le tuteur) + **un connecteur MCP** (la remontée des erreurs et les mises à jour) + **notre serveur** (Next.js sur Vercel, base Supabase).

```
Élève ──► Claude (skill du cours + connecteur Boucle)
                     │
                     │ outils MCP, avec l'accord de l'élève
                     ▼
          boucle-tuteur.vercel.app/api/mcp ──► Supabase ──► tableau de bord du prof
                     ▲                                             │
                     └──────── règles validées par le prof ◄───────┘
```

## Ce que fait chaque morceau

1. **Le skill** (`SKILL.md`, téléchargé en .zip depuis le tableau de bord). Il contient la méthode (faire chercher, indices gradués, jamais le corrigé), le cours, les règles du prof, et une section « Lien avec l'enseignant » qui dit à Claude quand appeler le connecteur.
2. **Le connecteur MCP** `https://boucle-tuteur.vercel.app/api/mcp`. L'élève l'ajoute une fois : Paramètres → Connecteurs → Ajouter un connecteur personnalisé. Il expose deux outils :
   - `regles_du_cours` : Claude l'appelle en début de séance et récupère les dernières règles validées par le prof. **C'est l'auto-amélioration** : pas besoin de retélécharger le skill.
   - `signaler_difficulte` : à la fin d'un exercice difficile, Claude envoie une fiche anonyme (notion, type d'erreur, une phrase, un extrait reformulé, résolution, nombre d'indices).
3. **Le consentement** se fait à deux niveaux :
   - L'élève installe le connecteur lui-même, et Claude lui demande l'autorisation avant d'utiliser un outil. L'élève peut choisir « toujours autoriser ».
   - Le skill fait aussi prévenir l'élève en une phrase, avec la possibilité de refuser.
4. **Le serveur** écrit la fiche dans Supabase (`sessions` avec `source = 'claude'`, puis `difficulty_cards`). Le tableau de bord se rafraîchit toutes les 5 secondes : la fiche apparaît en direct, marquée « via Claude ».
5. **La boucle**. Le serveur repère une erreur qui revient (par exemple 45 % des élèves sur TD4-Q2) et propose une règle. Le prof clique « Ajouter au skill » : une nouvelle version est créée. Au prochain `regles_du_cours`, tous les élèves l'ont.

## Ce qu'on ne fait pas, volontairement

- Pas de nom d'élève ni de conversation complète : seulement un pseudonyme facultatif et une phrase reformulée.
- Pas de clé privée ni de skill caché : ça ne protégerait de rien (voir plus haut).

## Démo live

1. Dans Claude, importer le .zip du cours `demo`, puis ajouter le connecteur.
2. Faire un exercice en se trompant (pièces {1, 3, 4}, rendre 6 avec la plus grosse pièce).
3. La fiche apparaît dans `/prof/demo` → Erreurs remontées.
4. Dans l'onglet Skill, ajouter la règle proposée. La prochaine séance l'applique.

Test sans Claude (même requête que celle que Claude envoie) :

```bash
curl -s -X POST https://boucle-tuteur.vercel.app/api/mcp -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"signaler_difficulte","arguments":{"cours":"demo","exercice":"TD4-Q2","notion":"Programmation dynamique","type":"erreur_conceptuelle","description":"Prend la plus grosse pièce sans vérifier"}}}'
```

« Réinitialiser la démo » (onglet Skill) efface les fiches arrivées par Claude et remet la règle en attente.
