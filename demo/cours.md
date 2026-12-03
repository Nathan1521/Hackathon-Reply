# Algorithmique — glouton et programmation dynamique

Le glouton prend une décision locale sans revenir dessus. Il faut une justification montrant que ce choix peut faire partie d'une solution optimale. Un contre-exemple suffit à invalider la règle.

En programmation dynamique, on décrit un sous-problème par un état précis, puis on combine des résultats déjà calculés. Pour un problème sur une suite, un état utile est souvent la meilleure valeur atteignable sur les $i$ premiers éléments.

Avant d'écrire une récurrence :

1. Dire exactement ce que représente l'état et vérifier ses cas de base.
2. Séparer les décisions possibles pour le dernier élément.
3. Vérifier quels éléments restent compatibles avec chaque décision.

Notation du cours : $F(i)$ désigne le meilleur score sur les $i$ premiers éléments. L'ensemble vide est autorisé.
