# Squishy-World-Quest

**Squishy World Quest** : jeu pour enfants du primaire. Dix contrées, un mini-jeu par contrée (10 niveaux de difficulté croissante), des jetons à gagner et 100 squishies à adopter.

Jouer : https://dinjadeb.github.io/Squishy-World-Quest/

## Contenu

- `index.html` : prototype jouable (un seul fichier, Three.js r128). S'ouvre directement dans un navigateur.
- `langue.js` et `langue-en.js` : langue de l’interface (détection de la langue de l’appareil, textes anglais).
- `musique.js` : musique d’ambiance (thèmes enregistrés en boucle, thème de secours composé dans le code).
- `musique/` : thèmes musicaux en MP3.
- `sons/` : bruits de pression des squishies, un par texture.
- `jeux.js` : les 10 mini-jeux (Canvas 2D, Web Audio, souris, tactile et clavier).
- `img/logo.webp` (accueil) et `img/logo-bandeau.webp` (en-tête) : logos du jeu.
- `squishy-calcul-spec.md` : spécification du jeu (règles, niveaux, jetons, squishies, sauvegarde, étapes).
- `squishy-calcul-production.xlsx` : tableau de production.
- `img/` : images de la carte du monde et des contrées ; `img/sq/` : images 3D des squishies ; `img/jeux/` : décors et objets 3D des mini-jeux ; `img/acc/` : accessoires d’avatar.
- `references/` : images de référence à déposer (liste dans la spécification).

## Tester un mini-jeu directement

Ajouter `?jeu=N` à l’adresse (N de 1 à 10) lance tout de suite le mini-jeu N en entraînement libre, même si sa contrée est encore fermée. `&dif=1`, `2` ou `3` choisit Facile, Moyen ou Difficile. Aucun jeton ni étoile n’est gagné : la sauvegarde ne change pas. Exemple : `https://dinjadeb.github.io/Squishy-World-Quest/?jeu=3&dif=2`. Ajouter `&mode=mys` ou `&mode=boss` lance la version défi mystère ou boss du jeu, par exemple `?jeu=1&dif=3&mode=boss`.
