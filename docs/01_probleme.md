# 01 — Le problème

## Le constat du sujet

Deux expériences, des outils presque identiques, des résultats opposés :

- **Harvard, 2023** — un tuteur GPT-4 conçu pour guider sans donner les réponses : les élèves apprennent plus de deux fois plus qu'en cours classique. Source : Kestin et al., *Scientific Reports*, 2025.
- **University of Maryland, automne 2025** — un tuteur GPT-4o déployé auprès de 2 379 étudiants dans de vrais cours : notes finales plus basses, moins de participation. Source : Liu et al., EdWorkingPaper 26-1598, 2026 (pas encore relu par des pairs).

**Leçon : ce n'est pas l'outil qui compte, c'est la façon dont il est conçu et piloté.**

## Le problème que nous traitons

Côté étudiants :
- ils utilisent déjà une IA générique (ChatGPT, etc.) sur leurs cours ;
- elle donne les réponses, ce qui remplace l'effort qui fait apprendre ;
- elle ne connaît ni les notations du prof, ni ses méthodes, ni les pièges de l'examen.

Côté profs :
- aucune visibilité sur la façon dont les élèves utilisent l'IA sur leur cours ;
- ils découvrent les incompréhensions au partiel, quand il est trop tard ;
- créer un bon tuteur IA demande du temps et des compétences en prompts qu'ils n'ont pas forcément.

## Pourquoi Harvard a marché (et ce qu'on en reprend)

Le tuteur de Kestin et al. reposait sur :
1. des consignes pédagogiques écrites explicitement ;
2. un déroulé pas à pas ;
3. des solutions de référence détaillées fournies au modèle ;
4. une rétroaction ciblée.

→ Notre produit permet à **n'importe quel prof** de reproduire ces conditions, sans ingénieur.

## Notre réponse à Maryland

À préparer avec soin : le jury posera la question.
- Le tuteur est **conçu et piloté par le prof**, pas laissé en libre-service générique.
- Il s'appuie sur les TD du prof et **ne remplace pas le cours** ni la présence en TD.
- Le prof voit les difficultés et **corrige le tuteur** au fil de l'eau.
- La vie privée est protégée (données agrégées par défaut), pour que les élèves osent se tromper.
- Attention : on ne connaît pas le détail de la conception du tuteur de Maryland. Ne pas affirmer pourquoi il a échoué.

## Preuves à collecter (TODO)

- [ ] Mini-sondage 20-30 étudiants : « Comment utilises-tu l'IA pour réviser ? Te sens-tu capable de refaire l'exercice seul après ? »
- [ ] 1-2 témoignages de profs si possible.

## Décisions

- 
