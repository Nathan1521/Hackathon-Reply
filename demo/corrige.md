# Corrigé de référence — TD1-Q1

À utiliser côté serveur pour guider et vérifier les réponses. Les questions ci-dessous correspondent aux trois points de l'énoncé.

## 1. Contre-exemple au choix glouton

Le glouton choisit le créneau 2, élimine les créneaux 1 et 3, puis peut choisir le créneau 4. Il obtient $10+1=11$. Les créneaux 1 et 3 sont compatibles et donnent $6+6=12$. Choisir un créneau maximal peut donc exclure deux créneaux compatibles dont le score cumulé est supérieur.

Pour guider l'élève, lui demander d'identifier les créneaux retirés par le premier choix et de comparer la somme de deux créneaux écartés compatibles à la somme du plan glouton.

## 2. Récurrence

$F(0)=0$ et $F(1)=a_1$ pour $n\geq 1$, puisque les points sont positifs ou nuls.

Pour $i\geq2$ :

- Si le créneau $i$ est écarté, le meilleur plan vaut $F(i-1)$.
- S'il est retenu, le créneau $i-1$ est interdit. On peut ajouter $a_i$ au meilleur plan sur les $i-2$ premiers créneaux, ce qui donne $F(i-2)+a_i$.

Ces deux cas couvrent toutes les sélections admissibles et leurs deux solutions sont réalisables. Ainsi $F(i)=\max(F(i-1),F(i-2)+a_i)$.

## 3. Application et complexité

Les valeurs successives de $F(0)$ à $F(4)$ sont $0,6,10,12,12$. Le meilleur score est 12.

Le calcul effectue un travail constant par créneau, soit $O(n)$ en temps. Conserver les deux valeurs précédentes suffit pour calculer le score en $O(1)$ mémoire auxiliaire. Pour $n=0$, on renvoie directement 0.
