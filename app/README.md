# Déclic

## Démarrer

Depuis la racine du dépôt, avec Node.js 22 ou plus récent :

```bash
cd app
npm start
```

Le TD de démonstration est accessible sur `http://127.0.0.1:4177`. L’espace enseignant est accessible à `/prof` avec le mot de passe local `declic-demo`. Aucun paquet à installer.

## Démo

1. Côté élève, expliquer pourquoi on pense prendre le créneau de valeur 10, puis tenter le nouveau cas. La réponse et sa justification doivent être correctes pour valider.
2. Côté prof, charger les six séances fictives dans la carte du TD. Les séances réelles et fictives sont comptées séparément. Trois séances qui signalent la même difficulté rendent le correctif publiable.
3. Publier le correctif **Choix glouton**. Ouvrir une nouvelle séance côté élève et rejouer le premier message. Le premier indice de la v2 demande de comparer les plans. Une séance déjà ouverte garde sa version, même après rechargement.
4. Pour un nouveau cours, déposer des fichiers TXT ou Markdown ou coller le contenu, répondre aux cinq questions, puis vérifier l’exercice et le cas de validation avant de publier le lien élève.

`/apercu.html` contient aussi l’aperçu autonome pour une présentation hors ligne sans serveur.

## Activer le modèle

Ajouter à `app/.env.local` un `OPENAI_API_KEY` et un `OPENAI_MODEL` prenant en charge le mode JSON de Chat Completions. Le modèle prépare le brouillon depuis les documents et les réponses du prof, puis répond aux élèves selon la version publiée. Le serveur envoie les sources utiles au fournisseur du modèle. L’évaluation utilise un cas et des réponses attendues validés par le prof avant publication. Le navigateur élève reçoit les choix à afficher.

Sans clé, le TD intégré fournit des indices locaux. Un prof peut aussi créer un cours en renseignant l’exercice et le cas de validation. Les données persistent dans `app/.declic/state.json`. Ce MVP utilise un seul processus Node et un espace enseignant partagé sur l’instance locale. L’architecture Next.js/Supabase prévue pour l’hébergement est décrite dans `docs/03_architecture.md`.

Si l’instance est bindée hors de l’interface de bouclage, configure `DECLIC_TEACHER_PASSWORD` avec un mot de passe dédié. Pour un service derrière un proxy HTTPS, configure aussi `DECLIC_SECURE_COOKIE=1`.

```bash
cd app
npm test
```
