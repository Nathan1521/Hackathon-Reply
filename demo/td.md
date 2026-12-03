# TD1-Q1 — Programmer des animations

Le campus a préparé $n$ créneaux numérotés de 1 à $n$. Animer le créneau $i$ rapporte $a_i$ points, avec $a_i \geq 0$. L'équipe ne peut pas animer deux créneaux consécutifs. Elle peut aussi ne retenir aucun créneau.

1. Un camarade propose de choisir le créneau de plus grande valeur, d'éliminer ses voisins puis de répéter. Comparez cette stratégie à une meilleure sélection sur l'exemple $[6, 10, 6, 1]$.
2. Soit $F(i)$ la valeur maximale sur les $i$ premiers créneaux. Donnez $F(0)$ et $F(1)$, puis exprimez $F(i)$ selon que le créneau $i$ est retenu ou non.
3. Calculez $F(4)$ sur l'exemple. Donnez les complexités en temps et en mémoire pour calculer uniquement le score optimal.
