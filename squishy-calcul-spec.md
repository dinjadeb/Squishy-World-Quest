# Squishy World Quest : spécification du jeu

> **Mise à jour : Multi-Jeux.** Les calculs sont remplacés par un mini-jeu par contrée (voir « Mini-jeux » ci-dessous). Les sections sur les calculs, les niveaux de calcul et les jetons par réponse décrivent l’ancienne version et sont gardées comme historique. Le reste (carte, 100 niveaux, trophées, boutique, collection, sauvegarde) est inchangé.

Document de base pour Claude Code. Le prototype fonctionnel est `index.html` (un seul fichier, Three.js r128). Les valeurs ci-dessous en sont tirées.

## Vision

Un enfant résout des calculs, gagne des jetons, avance sur une carte 3D du petit village au château ultime et adopte 100 squishies. Public : enfants du primaire. Langue : français, tutoiement.

Boucle : Choisir une pastille → répondre à 10 calculs → gagner jetons et étoiles → avancer sur la carte → adopter un squishy → revenir jouer.

## Arbre du jeu

Légende : [x] fait dans le prototype, [~] à améliorer, [ ] à faire.

- **Joueur**
  - Profil
    - [x] Surnom : 16 caractères au plus. Aucun mot de passe, aucun courriel.
    - [x] Plusieurs joueurs : Chaque enfant a sa partie sur le même appareil.
    - [x] Point de départ : Tout le monde commence au niveau 1 (le choix 1, 31 ou 71 a été retiré ; les anciens joueurs gardent le leur).
    - [x] Compagnon : Un squishy adopté suit le joueur sur la carte et dans les calculs.
  - Compte
    - [ ] Connexion hors de Claude : Compte parent facultatif pour retrouver la partie sur un autre appareil.
- **Quête**
  - Carte 3D
    - [x] Carte du monde : Premier écran après le choix du joueur. Image pré-rendue de l’île avec les 10 contrées et un repère numéroté par contrée. Les contrées fermées sont sous une brume.
    - [x] Vue de contrée : Un diorama par contrée avec ses 10 pastilles sur un chemin qui monte. Bouton Carte pour revenir à l’île.
    - [x] Contrées : 10 décors en images pré-rendues (générées avec Higgsfield, dans `img/`), même style et même disposition de 10 clairières. Les pastilles sont des boutons posés sur l’image ; leurs positions sont dans `PIC` dans `index.html`. La 3D reste en secours si une image manque.
    - [x] Déplacement : Toucher une contrée pour y entrer. Glisser pour se déplacer. Flèches pour changer de contrée, au doigt ou au clavier.
    - [x] Pastilles : Or : réussi. Rose : niveau actuel. Blanc : ouvert. Gris : verrouillé.
    - [ ] Images de référence : Refaire le style des décors selon les images fournies.
    - [ ] Passage de contrée : Courte animation à l’arrivée dans une nouvelle contrée.
    - [ ] Finale du château : Scène spéciale quand le niveau 100 est réussi.
  - Progression
    - [x] Déverrouillage : Le niveau suivant s’ouvre dès 1 étoile.
    - [x] Étoiles : Réponses du premier coup : 5 = 1 étoile, 7 = 2, 9 = 3.
    - [x] Rejouer : Toujours permis. Seules les nouvelles étoiles donnent un bonus.
- **Calculs**
  - Partie
    - [x] 10 questions : Tirées au hasard selon la règle du niveau, sans chronomètre.
    - [x] Deux essais : Erreur : indice visuel, puis 2e essai à moitié prix. Ensuite, la réponse est montrée.
    - [x] Indices : Ronds à compter, rangées, ou décomposition en étapes.
  - Opérations
    - [x] Addition et soustraction : Jusqu’à 20, puis 100, puis 1000.
    - [x] Multiplication et division : Tables de 2 à 12, puis nombres à deux chiffres.
  - Entraînement libre
    - [x] Choix : Une opération et une difficulté parmi 3. Rapporte des jetons, sans étoiles.
- **Jetons**
  - Gagner
    - [x] Par réponse : De 2 à 16 jetons selon l’opération et la taille des nombres.
    - [x] Bonus d’étoiles : Coefficient d’étoiles × valeur de la contrée.
  - Dépenser
    - [x] Boutique seulement : Aucun achat réel, aucune publicité, aucun tirage au hasard payant.
- **Boutique**
  - Catalogue
    - [x] 100 squishies : 10 familles de 10. Prix croissants.
    - [x] Ouverture : Une famille s’ouvre quand le joueur atteint sa contrée.
    - [x] Filtres : Tous, à ma portée, manquants.
  - Adoption
    - [x] Achat : Fiche, prix, jetons restants, bouton Adopter. Un exemplaire de chaque.
- **Collection**
  - Squishies
    - [x] Étagère : 100 cases. Les manquants sont en silhouette.
    - [x] Presser : Le squishy s’écrase et rebondit avec un son.
  - Trophées
    - [x] Un par contrée : Gagné quand ses 10 niveaux sont réussis.
- **Sauvegarde**
  - Automatique
    - [x] Navigateur : Après chaque bonne réponse et chaque achat.
    - [x] Compte Claude : Copie privée pour la personne connectée, si disponible.
    - [ ] Serveur du jeu : Nécessaire pour une version publique avec comptes.
- **Ambiance**
  - Son
    - [x] Effets : Bonne réponse, erreur, achat, pression. Peut être coupé.
    - [ ] Musique : Un thème par contrée.
  - Squishies
    - [ ] Version 3D : Remplacer les dessins par des modèles 3D selon tes images.

## Écran d’ouverture et langues

- À chaque ouverture (ou actualisation) de la page, le jeu montre un écran d’ouverture : le grand logo, le titre « Ta quête commence : adopte les 100 squishies ! » et le bouton « Débuter l’aventure ». Ce bouton mène à l’accueil : le choix du joueur s’il y en a déjà, sinon le surnom et le premier squishy.
- Aide et informations : un bouton « ? » en haut à droite de l’écran d’ouverture et une ligne « Aide et informations » dans les réglages ouvrent la même fenêtre : comment jouer, pour les parents (aucun achat, aucune publicité, aucun compte, sauvegarde sur l’appareil), confidentialité et conditions (pages confidentialite.html et conditions.html, en brouillon, français et anglais), contact (adresse à venir), crédits et version. En bas de l’écran d’ouverture, « Partage avec tes amis » montre le code QR du jeu, copie le lien ou ouvre le menu de partage de l’appareil.
- Accueil en étapes : deux boutons, « Créer ton avatar » (surnom et premier squishy) et « Partie existante » (la liste des joueurs : squishy, nom, squishies et jetons). « Partie existante » est grisé tant qu’aucun joueur n’existe. Un bouton « Retour » ramène au choix. « Changer de joueur » mène directement à la liste.
- Musique d’ambiance (`musique.js`, Web Audio) : un thème par contrée, en boucle. Phase 1 : thème d’accueil enregistré (orchestral doux, glockenspiel, cordes pincées, flûte ; fichier `musique/accueil.mp3`), joué partout pour l’instant. Il démarre au vrai début du morceau avec un fondu d’entrée de 2,5 s, puis boucle sans coupure à partir de 2,5 s (le raccord fin → début est préparé dans le fichier). Phases suivantes : un thème par contrée. Si le fichier ne se charge pas, le thème du village composé dans le code prend le relais. La musique démarre au bouton « Débuter l’aventure », baisse pendant les mini-jeux, et a son propre réglage « Couper la musique » (sauvegarde : `music`). « Couper les sons » coupe aussi la musique.
- Décors des mini-jeux : chaque mini-jeu se passe dans sa contrée et son décor la rappelle, sans montrer d’éléments d’une contrée plus loin (pas de lave avant le volcan). Faits : le Bain moussant (village), le Distributeur de friandises (stand au milieu du verger géant, sous les pommiers et les poiriers, 8 friandises en images 3D, boutons en verre) et l’Attrape-squishy (forêt moelleuse avec de petits squishies au pied des arbres, sans aucun fruit, poutre en bois, panier plus large que l’écran ; pince, jeton, œuf et rochers en images 3D ; dès le niveau moyen, les objets s’enfoncent dans la paille et ressortent au hasard au lieu de défiler). Memory express : terrasse d’un chalet face aux montagnes enneigées, cartes en 3D (dos lilas à la montagne, face crème, face dorée quand la paire est trouvée), flocons qui tombent. Tri de la nurserie : nurserie de la contrée des bonbons, les deux paniers en gaufrette font partie du décor, étiquettes sur des plaques de verre, coussin nuage sous le bébé. Éclosion rythmée : plage du lagon, œuf et nid de sable et d’algues en 3D, l’œuf tremble quand il se fissure, étoiles de mer qui sautent sur un coup parfait. Chorégraphie : clairière du jardin des champignons avec guirlandes lumineuses, quatre têtes de champignons en 3D (rose, bleu, jaune, vert), sans squishy ni numéro, pleinement opaques, pour rester lisibles : elles s’écrasent et s’illuminent quand leur note joue, et la règle parle de leur chorégraphie musicale. Saut de nuage : ciel pastel des îles flottantes, nuages plateformes en 3D, petits nuages de fond en parallaxe. Labyrinthe glissant : plateau de pierre du volcan des monstres (lave seulement au loin), dalles d’obsidienne lisse, rochers de basalte aux fissures lumineuses, coffre doré en 3D. Fusion de gelées : grande salle du château ultime, bocal de verre au cadre doré, la plus grosse gelée porte une couronne, étoiles dorées sur les grosses fusions. Les 10 mini-jeux ont leur décor.
- Icônes des mini-jeux : 10 icônes 3D (`img/jeux/ico/j01.webp` à `j10.webp`) sur la carte, dans l’entraînement libre, le classement et l’écran avant de jouer ; l’émoji reste en secours.
- Trophées (collection) : coupe 3D dorée (`img/jeux/trophee.webp`) ; un trophée pas encore gagné montre la silhouette de la même coupe, poignées comprises.
- Raccourci d’étoiles : 20 étoiles dans une contrée (sur 30) ouvrent la contrée suivante, même s’il reste des niveaux. Battre le boss du niveau 10 l’ouvre aussi : personne n’est bloqué. Les niveaux laissés derrière restent jouables, et le trophée demande toujours les 10 niveaux. Sur la carte du monde, chaque contrée ouverte montre ses étoiles (⭐ n/30) et la prochaine contrée fermée montre le compte vers le raccourci (⭐ n/20). L’Attrape-squishy et le Distributeur ont été échangés (contrées 2 et 3) : les records de chaque joueur suivent leur jeu. La carte du monde affiche « ⭐ n/20 » sous la contrée suivante ; la liste des niveaux montre les étoiles de chaque contrée.
- Rythme de chaque contrée : le niveau 5 est un défi mystère (pastille « ? » brillante sur la carte), le niveau 10 est le boss (pastille avec couronne). Les sauvegardes ne changent pas.
  - Défi mystère : même mini-jeu avec un décor de variante et une petite règle spéciale, annoncée avant de jouer. Bain : bain de minuit, certains squishies sortent à peine de la mousse. Distributeur : machine dorée, une friandise en double dans chaque commande. Attrape-squishy : forêt de nuit avec lucioles, pince plus rapide. Memory : grotte de glace, les cartes cachées se mélangent à mi-temps.
  - Boss : un personnage original, farceur mais pas effrayant, avec son décor. Sa barre de vie baisse à chaque réussite ; à 50 % on le bat et on gagne le trophée. Le Roi Gadoue (Bain), Gourmandin (Distributeur), Fripon (Attrape-squishy), Frimas (Memory), Nounou Guimauve (Tri : 16 bébés, paniers échangés deux fois). Capitaine Pieuvrette (Éclosion : 16 cercles plus rapides, parfois deux de suite). Mystère de l’Éclosion : marée de nuit, un cercle sur trois s’efface en chemin. Maestro Champi (Chorégraphie : suite plus longue de 2 notes, un peu plus rapide). Mystère de la Chorégraphie : jardin de nuit, les champignons changent de place à mi-parcours en gardant leur note et leur couleur. Souffli (Saut de nuage : 12 sauts, un vent annoncé par une flèche pousse le squishy en l’air). Mystère du Saut : nuit étoilée, des nuages timides pâlissent et on ne peut atterrir que s’ils sont bien visibles. Gloupi (Labyrinthe : plateau plus grand, 4 coffres, un coup de marge en moins). Mystère du Labyrinthe : volcan de nuit, des pierres chaudes orange arrêtent net le squishy et servent de relais. Reine Gelée (Fusion : score visé +30 %, 100 s, elle lance ses propres petites gelées dans le bocal). Mystère de la Fusion : château de nuit, la gelée suivante reste cachée. Mystère du Tri : nurserie de nuit, les paniers changent de côté tous les 4 bébés. La partie est un peu plus longue ou plus dure. La barre de vie marche déjà pour les 10 mini-jeux ; les 10 mini-jeux ont leurs décors mystère et boss.
- Écran avant de jouer : un tableau montre les habiletés demandées par le mini-jeu (rapidité, mémoire, précision, logique, observation), avec une barre et un pourcentage chacune.
- Fin d’une contrée : quand on réussit le niveau 10, 20, 30…, l’écran de fin annonce la contrée suivante et son mini-jeu, et le bouton « Nouvelle contrée : … » montre la carte du monde puis entre dans la nouvelle contrée. On touche soi-même le premier niveau : on voit bien qu’on change de contrée et de jeu.
- Animations du décor : une toile transparente sur l’image de la contrée (positions en % de l’image). Toutes les contrées et la carte du monde : reflets sur l’eau, cascades, fumée, oiseaux (mouettes au lagon, aigle aux montagnes), papillons, lucioles et feu de camp (forêt), abeilles (verger), neige et lanternes (montagnes), étincelles sucrées et rivière de chocolat (bonbons), poissons qui sautent (lagon), spores lumineuses (champignons), nuages et étoiles (nuages), lave, braises et cristaux (volcan), feux d’artifice, fontaines et pétales (château). Arrêtées pendant les mini-jeux, quand la page est cachée et si l’appareil demande moins de mouvement.
- Langue : celle de l’appareil, détectée automatiquement. Français si l’appareil est en français, anglais pour toutes les autres langues. Le joueur peut changer de langue sur l’écran d’ouverture ou dans ses réglages (Français / English) ; ce choix est gardé sur l’appareil (`squishy-lang`).
- Les noms des squishies ne se traduisent pas : ce sont des noms propres, les mêmes dans toutes les langues.
- Code : `langue.js` (détection, `trad()`), `langue-en.js` (textes anglais, la clé est le texte français). Pour ajouter une langue : un dictionnaire de plus et une ligne dans la détection.

## Mini-jeux

Code : `jeux.js` expose `window.MINI = {games, run, stop, unlock, cur}`. Chaque jeu dessine dans un canvas logique 360 × 480 (Canvas 2D, mis à l’échelle, souris et tactile unifiés, clavier en option), avec des bruitages Web Audio qui respectent le réglage du son. Un jeu reçoit une difficulté de 0 à 9 (le numéro du niveau dans la contrée) et finit avec un score de 0 à 1.

| Contrée | Mini-jeu | But | Ce qui augmente avec la difficulté | Clavier |
|---|---|---|---|---|
| 1 | Le Bain moussant | Frotter 10 squishies sales qui sautent de la baignoire | Boules de boue et petit crabe pinceur à éviter | Espace |
| 2 | L’Attrape-squishy | Pince : jetons et œufs, pas de cailloux | Vitesse, cailloux | Flèches, Espace |
| 3 | Le Distributeur de friandises | Refaire une commande de 2 à 5 ingrédients | Longueur, 8 ingrédients, chrono | 1 à 8 |
| 4 | Le Memory express | Paires après 2 s d’aperçu | Paires (3 à 8), temps | Flèches, Entrée |
| 5 | Le Tri de la nurserie | Glisser chaque bébé du bon côté | Couleur puis familles, côtés inversés | Flèches |
| 6 | L’Éclosion rythmée | Toucher quand l’anneau touche l’œuf | Vitesse des anneaux | Espace |
| 7 | La Chorégraphie des squishies | Répéter la suite de notes | Longueur (4 à 10), 1 seule vie | 1 à 4 |
| 8 | Le Saut de nuage | Maintenir pour charger, lâcher pour sauter | Écarts, nuages qui bougent | Espace |
| 9 | Le Labyrinthe glissant | Glisser sur la pierre lisse jusqu’au coffre | Taille, coups limités | Flèches |
| 10 | La Fusion de gelées | Fusionner jusqu’au score visé | Score visé, débordement | Flèches, Espace |

- **Étoiles** : score ≥ 90 % → 3, ≥ 70 % → 2, ≥ 50 % → 1. Le niveau suivant s’ouvre avec 1 étoile.
- **Jetons** : `round(BASE[contrée] × score)` ; un niveau déjà réussi rejoué sans gagner plus d’étoiles ne rapporte que 20 % de ces jetons, avec `BASE = [25, 35, 55, 50, 60, 70, 80, 85, 130, 110]`, plus le bonus d’étoiles inchangé.
- **Entraînement libre** : les mini-jeux des contrées déjà ouvertes, en Facile, Moyen ou Difficile. Ni jetons ni étoiles : on s’y entraîne seulement.

## Avatar et accessoires

- **Premier squishy** : à l’inscription, le joueur choisit son premier squishy parmi 4 dumplings (Ravi, Baobou, Baluchon, Shumi). Il devient son compagnon ; il peut ensuite en choisir un autre parmi ceux qu’il a adoptés.
- **Mon avatar** (page Collection) : le compagnon en grand et 8 accessoires (chapeau magique, couronne, lunettes cœur, gros nœud, écharpe, fleur, casque audio, cape). Toucher un accessoire l’essaie sur le compagnon.
- **Squishies déguisés** (Boutique, onglet « Exclusivités ») : 4 squishies avec des accessoires déjà choisis (Dorado royal, Matcha DJ, Bleu-Riz d’hiver, Betterave fleurie).
- **Déblocage** : pour l’instant, tout est barré « Bientôt », sans prix. Le mode de déblocage reste à décider. Un achat réel demanderait de changer la règle « Aucun achat réel » et d’ajouter un contrôle parental.
- **Placement** : chaque accessoire se place sur n’importe quel squishy grâce à la silhouette et à la position des yeux, mesurées sur chaque image (`BOX`).

## Classement

- Onglet **Classement** dans le menu. Pour l’instant, il compare les joueurs du même appareil (aucun serveur).
- **Général** : total d’étoiles, puis trophées, puis squishies adoptés.
- **Par mini-jeu** : meilleur record de chaque pseudo. Points = score (%) × difficulté (1 à 10). Les niveaux et l’entraînement comptent.
- **Plus tard, en ligne** : les records `best` sont prêts à être envoyés à un service (Supabase, Firebase…), avec l’accord demandé dans les consignes, des pseudos générés et aucune donnée personnelle.

## Carte et contrées

| N° | Contrée | Niveaux | Calculs | Famille | Valeur | Décor actuel |
|---|---|---|---|---|---|---|
| 1 | Le petit village | 1-10 | Additions jusqu’à 20 | Dumplings | 3 | Maisons colorées, cheminées, puits, arbres |
| 2 | La forêt moelleuse | 11-20 | Soustractions jusqu’à 20 | Mochis | 4 | Sapins, arbres ronds, petits champignons |
| 3 | Le verger géant | 21-30 | Plus et moins jusqu’à 100 | Fruits | 6 | Pommiers et orangers, fruits géants au sol |
| 4 | Les montagnes | 31-40 | Tables de 2, 3, 4, 5 et 10 | Animaux | 5 | Sommets enneigés, rochers, sapins |
| 5 | La contrée des bonbons | 41-50 | Divisions faciles | Pâtisserie | 6 | Sucettes, cannes en sucre, beignes, gélatines |
| 6 | Le lagon | 51-60 | Tables de 6 à 12 | Océan | 7 | Plage, palmiers, eau turquoise, voiliers |
| 7 | Le jardin des champignons | 61-70 | Divisions corsées | Jardin | 8 | Champignons et fleurs plus grands que le joueur |
| 8 | Les îles de nuages | 71-80 | Plus et moins jusqu’à 1000 | Ciel | 9 | Crête blanche, nuages, arc-en-ciel à traverser |
| 9 | Le volcan des monstres | 81-90 | Grandes × et ÷ | Monstres | 12 | Volcans, cristaux, petits monstres à un œil |
| 10 | Le château ultime | 91-100 | Le grand mélange | Légendes | 14 | Montée finale, tourelles, grand château au sommet |

Deux vues 3D. La carte du monde montre l’île entière : le village à l’avant, le château au centre, les autres contrées en spirale autour. Chaque contrée a son repère numéroté : rose pour la contrée en cours, or quand son trophée est gagné, gris avec un cadenas si elle est encore fermée. En entrant dans une contrée, on voit son diorama : 10 pastilles sur un chemin qui monte par paliers, avec rivière et cascades dans certaines contrées. Le compagnon saute de pastille en pastille. Style visé : rendu 3D « diorama » comme l’image d’inspiration du petit village ; le canyon sert d’exemple d’ambiance (lumière, détails). La liste des niveaux reste accessible si la 3D ne fonctionne pas.

## Règles des niveaux

| Niveau | Règle | Exemples |
|---|---|---|
| 1 | Additions, total de 2 à 6 | 1 + 1, 4 + 1, 1 + 2 |
| 2 | Additions, total de 2 à 8 | 2 + 4, 5 + 2, 1 + 4 |
| 3 | Additions, total de 2 à 9 | 7 + 1, 1 + 1, 2 + 6 |
| 4 | Additions, total de 2 à 11 | 1 + 3, 3 + 1, 1 + 1 |
| 5 | Additions, total de 2 à 12 | 1 + 1, 2 + 2, 5 + 3 |
| 6 | Additions, total de 3 à 14 | 2 + 11, 8 + 2, 3 + 5 |
| 7 | Additions, total de 4 à 15 | 4 + 9, 4 + 5, 7 + 3 |
| 8 | Additions, total de 5 à 17 | 11 + 2, 4 + 1, 2 + 6 |
| 9 | Additions, total de 6 à 18 | 11 + 5, 3 + 5, 6 + 8 |
| 10 | Additions, total de 7 à 20 | 10 + 1, 3 + 6, 7 + 2 |
| 11 | Soustractions à partir de 2 à 6 | 5 − 1, 3 − 1, 6 − 4 |
| 12 | Soustractions à partir de 2 à 8 | 6 − 5, 5 − 2, 6 − 2 |
| 13 | Soustractions à partir de 2 à 9 | 6 − 3, 7 − 4, 9 − 8 |
| 14 | Soustractions à partir de 2 à 11 | 10 − 6, 11 − 1, 6 − 5 |
| 15 | Soustractions à partir de 3 à 12 | 8 − 3, 7 − 5, 4 − 1 |
| 16 | Soustractions à partir de 4 à 14 | 10 − 2, 12 − 8, 6 − 5 |
| 17 | Soustractions à partir de 5 à 15 | 6 − 3, 15 − 13, 13 − 8 |
| 18 | Soustractions à partir de 6 à 17 | 13 − 12, 10 − 7, 14 − 4 |
| 19 | Soustractions à partir de 7 à 18 | 14 − 6, 18 − 1, 15 − 12 |
| 20 | Soustractions à partir de 8 à 20 | 14 − 3, 13 − 7, 9 − 4 |
| 21 | + ou −, nombres de 15 à 30 | 24 + 6, 18 + 1, 24 − 19 |
| 22 | + ou −, nombres de 15 à 38 | 19 − 6, 13 + 6, 11 + 27 |
| 23 | + ou −, nombres de 15 à 46 | 18 − 3, 6 + 27, 26 − 18 |
| 24 | + ou −, nombres de 15 à 53 | 53 − 37, 26 − 12, 12 + 11 |
| 25 | + ou −, nombres de 15 à 61 | 45 − 35, 31 − 17, 37 − 5 |
| 26 | + ou −, nombres de 15 à 69 | 11 + 5, 12 + 6, 21 + 12 |
| 27 | + ou −, nombres de 15 à 77 | 66 − 11, 26 − 1, 54 − 22 |
| 28 | + ou −, nombres de 15 à 84 | 78 − 62, 41 − 25, 27 + 13 |
| 29 | + ou −, nombres de 15 à 92 | 54 + 14, 47 − 41, 60 + 12 |
| 30 | + ou −, nombres de 15 à 100 | 34 − 8, 21 + 61, 70 + 14 |
| 31 | Multiplications, table de 2 | 2 × 2, 2 × 10, 2 × 1 |
| 32 | Multiplications, table de 2, 10 | 8 × 10, 10 × 5, 6 × 10 |
| 33 | Multiplications, table de 5, 10 | 10 × 9, 8 × 10, 9 × 10 |
| 34 | Multiplications, table de 2, 5, 10 | 2 × 4, 5 × 2, 10 × 8 |
| 35 | Multiplications, table de 3 | 6 × 3, 8 × 3, 3 × 4 |
| 36 | Multiplications, table de 3, 5 | 1 × 5, 5 × 10, 2 × 3 |
| 37 | Multiplications, table de 4 | 4 × 2, 4 × 9, 4 × 3 |
| 38 | Multiplications, table de 3, 4 | 3 × 10, 4 × 9, 3 × 4 |
| 39 | Multiplications, table de 2, 3, 4, 5 | 4 × 10, 7 × 4, 2 × 8 |
| 40 | Multiplications, table de 2, 3, 4, 5, 10 | 10 × 3, 8 × 5, 4 × 2 |
| 41 | Divisions par 2 | 20 ÷ 2, 16 ÷ 2, 8 ÷ 2 |
| 42 | Divisions par 2, 10 | 20 ÷ 2, 14 ÷ 2, 6 ÷ 2 |
| 43 | Divisions par 5, 10 | 30 ÷ 5, 40 ÷ 10, 60 ÷ 10 |
| 44 | Divisions par 2, 5, 10 | 20 ÷ 10, 10 ÷ 10, 8 ÷ 2 |
| 45 | Divisions par 3 | 9 ÷ 3, 6 ÷ 3, 18 ÷ 3 |
| 46 | Divisions par 3, 5 | 3 ÷ 3, 15 ÷ 5, 20 ÷ 5 |
| 47 | Divisions par 4 | 40 ÷ 4, 20 ÷ 4, 8 ÷ 4 |
| 48 | Divisions par 3, 4 | 16 ÷ 4, 12 ÷ 3, 36 ÷ 4 |
| 49 | Divisions par 2, 3, 4, 5 | 14 ÷ 2, 50 ÷ 5, 16 ÷ 4 |
| 50 | Divisions par 2, 3, 4, 5, 10 | 27 ÷ 3, 30 ÷ 10, 20 ÷ 10 |
| 51 | Multiplications, table de 6 | 7 × 6, 6 × 5, 6 × 8 |
| 52 | Multiplications, table de 5, 6 | 10 × 6, 5 × 7, 5 × 8 |
| 53 | Multiplications, table de 7 | 7 × 8, 8 × 7, 7 × 4 |
| 54 | Multiplications, table de 6, 7 | 3 × 6, 1 × 6, 1 × 7 |
| 55 | Multiplications, table de 8 | 8 × 2, 8 × 4, 10 × 8 |
| 56 | Multiplications, table de 7, 8 | 8 × 3, 7 × 2, 7 × 1 |
| 57 | Multiplications, table de 9 | 9 × 2, 4 × 9, 9 × 9 |
| 58 | Multiplications, table de 8, 9 | 10 × 9, 9 × 2, 3 × 8 |
| 59 | Multiplications, table de 6, 7, 8, 9 | 9 × 1, 7 × 9, 8 × 9 |
| 60 | Multiplications, table de 6, 7, 8, 9, 11, 12 | 6 × 7, 11 × 4, 8 × 1 |
| 61 | Divisions par 6 | 36 ÷ 6, 54 ÷ 6, 6 ÷ 6 |
| 62 | Divisions par 5, 6 | 18 ÷ 6, 6 ÷ 6, 48 ÷ 6 |
| 63 | Divisions par 7 | 35 ÷ 7, 28 ÷ 7, 49 ÷ 7 |
| 64 | Divisions par 6, 7 | 42 ÷ 6, 21 ÷ 7, 14 ÷ 7 |
| 65 | Divisions par 8 | 56 ÷ 8, 64 ÷ 8, 80 ÷ 8 |
| 66 | Divisions par 7, 8 | 21 ÷ 7, 42 ÷ 7, 16 ÷ 8 |
| 67 | Divisions par 9 | 90 ÷ 9, 81 ÷ 9, 9 ÷ 9 |
| 68 | Divisions par 8, 9 | 18 ÷ 9, 8 ÷ 8, 27 ÷ 9 |
| 69 | Divisions par 6, 7, 8, 9 | 30 ÷ 6, 72 ÷ 9, 32 ÷ 8 |
| 70 | Divisions par 6, 7, 8, 9, 11, 12 | 44 ÷ 11, 48 ÷ 12, 54 ÷ 6 |
| 71 | + ou −, nombres de 100 à 200 | 120 − 25, 110 − 71, 90 + 78 |
| 72 | + ou −, nombres de 100 à 289 | 108 − 16, 70 + 194, 245 − 177 |
| 73 | + ou −, nombres de 100 à 378 | 95 + 90, 104 + 102, 79 + 52 |
| 74 | + ou −, nombres de 100 à 467 | 298 + 100, 68 + 73, 200 + 75 |
| 75 | + ou −, nombres de 100 à 556 | 370 − 75, 150 + 266, 279 − 235 |
| 76 | + ou −, nombres de 100 à 644 | 324 + 143, 70 + 281, 412 − 186 |
| 77 | + ou −, nombres de 100 à 733 | 308 + 258, 217 + 70, 680 − 561 |
| 78 | + ou −, nombres de 100 à 822 | 551 + 151, 602 − 305, 351 − 77 |
| 79 | + ou −, nombres de 100 à 911 | 80 + 76, 580 − 266, 90 + 154 |
| 80 | + ou −, nombres de 100 à 1000 | 251 + 540, 936 − 537, 157 + 98 |
| 81 | × ou ÷, nombres de 13 à 28 avec 2 à 4 | 16 × 4, 32 ÷ 2, 76 ÷ 4 |
| 82 | × ou ÷, nombres de 13 à 36 avec 2 à 5 | 44 ÷ 2, 14 × 3, 84 ÷ 4 |
| 83 | × ou ÷, nombres de 13 à 44 avec 2 à 6 | 28 × 2, 60 ÷ 4, 20 × 5 |
| 84 | × ou ÷, nombres de 13 à 52 avec 2 à 7 | 190 ÷ 5, 74 ÷ 2, 154 ÷ 7 |
| 85 | × ou ÷, nombres de 13 à 60 avec 2 à 8 | 200 ÷ 5, 175 ÷ 7, 16 × 8 |
| 86 | × ou ÷, nombres de 13 à 68 avec 2 à 9 | 35 × 8, 48 × 6, 126 ÷ 7 |
| 87 | × ou ÷, nombres de 13 à 76 avec 2 à 9 | 53 × 7, 42 × 3, 330 ÷ 6 |
| 88 | × ou ÷, nombres de 13 à 84 avec 2 à 9 ; aussi deux chiffres × deux chiffres | 20 × 15, 104 ÷ 2, 19 × 12 |
| 89 | × ou ÷, nombres de 13 à 92 avec 2 à 9 ; aussi deux chiffres × deux chiffres | 53 × 9, 20 × 17, 279 ÷ 9 |
| 90 | × ou ÷, nombres de 13 à 100 avec 2 à 9 ; aussi deux chiffres × deux chiffres | 12 × 15, 17 × 17, 13 × 18 |
| 91 | Mélange des contrées 6 à 9, difficulté 1 à 10 de chacune | 60 ÷ 12, 92 × 2, 231 − 83 |
| 92 | Mélange des contrées 6 à 9, difficulté 1 à 10 de chacune | 56 ÷ 8, 814 − 328, 235 − 73 |
| 93 | Mélange des contrées 6 à 9, difficulté 2 à 10 de chacune | 6 ÷ 6, 20 × 15, 15 × 11 |
| 94 | Mélange des contrées 6 à 9, difficulté 2 à 10 de chacune | 6 × 1, 35 + 151, 9 × 9 |
| 95 | Mélange des contrées 6 à 9, difficulté 3 à 10 de chacune | 15 × 7, 4 × 8, 399 ÷ 7 |
| 96 | Mélange des contrées 6 à 9, difficulté 3 à 10 de chacune | 245 ÷ 5, 220 ÷ 5, 7 × 9 |
| 97 | Mélange des contrées 6 à 9, difficulté 4 à 10 de chacune | 65 × 2, 653 − 463, 377 − 234 |
| 98 | Mélange des contrées 6 à 9, difficulté 4 à 10 de chacune | 609 ÷ 7, 33 × 6, 387 ÷ 9 |
| 99 | Mélange des contrées 6 à 9, difficulté 5 à 10 de chacune | 90 ÷ 9, 36 ÷ 9, 72 ÷ 3 |
| 100 | Mélange des contrées 6 à 9, difficulté 5 à 10 de chacune | 27 ÷ 9, 252 ÷ 9, 10 × 8 |

Toujours : 10 questions, résultat entier et positif, pas de doublon dans un niveau quand c’est possible, pas de chronomètre.

## Jetons

- Addition, total jusqu’à 10 : 2
- Addition, total jusqu’à 20 : 3
- Addition, total jusqu’à 100 : 5
- Addition, total au-delà de 100 : 8
- Soustraction : supplément par rapport à l’addition : +1
- Multiplication : petites tables, ou × 10 : 5
- Multiplication : les deux nombres de 6 à 12, sauf × 10 : 7
- Multiplication : un nombre plus grand que 12 : 11
- Multiplication : un nombre plus grand que 12, l’autre plus grand que 10 : 15
- Division : supplément par rapport à la multiplication : +1
- Avec indice ou au 2e essai : moitié, arrondie au jeton supérieur.
- Étoiles selon les réponses du premier coup : 5 = 1, 7 = 2, 9 = 3. Coefficients : 0, 2, 3, 5.
- Bonus = (coefficient obtenu − ancien coefficient) × valeur de contrée. Jamais négatif.
- Prix = arrondi au multiple de 5 de (7 + 1,3 × rang de 0 à 9) × valeur de contrée.
- Une famille s’ouvre quand le premier niveau de sa contrée est accessible. Le squishy 1 est offert.
- Aucun achat réel, aucune publicité, aucun tirage au hasard payant.

## Squishies

Images 3D : `img/sq/001.webp` à `100.webp` (384 px, fond transparent). Quand une image manque, le jeu dessine le squishy en SVG. Fait : les 100 squishies.

Toucher : dans la fiche d’un squishy, on le presse au doigt là où on veut (dessus, côté, avec deux doigts) : la mousse se creuse sous le doigt avec une ombre douce, le squishy s’aplatit dans le sens de la pression, et le creux suit le doigt. Au relâchement, il reprend sa forme selon sa texture : Lisse, Duveteux et Alvéolé remontent lentement (« slow rise »), Gel tremblote, À pois rebondit, Marbré résiste et revient vite. Clavier : Entrée garde l’ancien rebond. Petite vibration sur les téléphones qui le permettent.

Son : chaque texture a son propre bruit réel enregistré (fichiers `sons/presse-*.mp3`, faits par IA) : Lisse = mousse pressée, Gel = juteux et gluant, Pailleté = écrasement qui crépite, Marbré = caoutchouc ferme, À pois = balle molle qui rebondit, Duveteux = peluche serrée, Nacré = gel avec un petit tintement, Nervuré = plastique qui craque, Granité = sac de riz écrasé, Alvéolé = éponge mouillée. La hauteur change selon le squishy et la famille. Le son composé dans le code sert de secours. Avant : Lisse = moelleux, Gel = jelly, Pailleté = pétillant, Marbré = dur, À pois = rebondissant, Duveteux = duveteux, Nacré = cristallin, Nervuré = craquant, Granité = croustillant, Alvéolé = spongieux. La hauteur du son change selon le squishy et la famille : les 100 sons sont tous différents. Le bouton Son coupe tout.

| N° | Nom | Famille | Texture | Corps | Couleurs | Accessoires |
|---|---|---|---|---|---|---|
| 1 | Ravi | Dumplings | Lisse | gyoza | #ffe3c2 #f2a65a | pleat |
| 2 | Baobou | Dumplings | Marbré | bun | #fff3e0 #f7c8a0 | twist |
| 3 | Baluchon | Dumplings | Nacré | sac | #ffd0a8 #e8543f | tie |
| 4 | Vapeur | Dumplings | Alvéolé | bun | #f6f0d2 #d99a4e | steam |
| 5 | Shumi | Dumplings | Pailleté | cube | #ffd75e #ff7a3d | open |
| 6 | Matcha | Dumplings | Duveteux | gyoza | #a9d86e #5c9c3a | pleat |
| 7 | Betterave | Dumplings | Granité | sac | #f0609e #9c1f5c | tie |
| 8 | Bleu-Riz | Dumplings | Gel | bun | #8fc4f5 #3f76c9 | twist |
| 9 | Piquant | Dumplings | À pois | gyoza | #ff7a4a #c9281c | flam + pleat |
| 10 | Dorado | Dumplings | Nervuré | sac | #ffc62e #ff8a00 | stars + tie |
| 11 | Plouf | Mochis | Nervuré | bun | #ffb3cf #ff6f9f | aucun |
| 12 | Cubi | Mochis | Lisse | cube | #7fd6f2 #2a9bd0 | aucun |
| 13 | Goutti | Mochis | Marbré | drop | #8ee0c4 #2fa884 | aucun |
| 14 | Boubou | Mochis | Nacré | ball | #ffcf5c #f29a1f | aucun |
| 15 | Sésame | Mochis | Alvéolé | bun | #cfc6c0 #5b5050 | aucun |
| 16 | Glaçon | Mochis | Pailleté | cube | #c9eeff #78bdf0 | aucun |
| 17 | Pistache | Mochis | Duveteux | egg | #c5e08a #80a93a | aucun |
| 18 | Réglisse | Mochis | Granité | ball | #6f5a80 #b99ad0 | aucun |
| 19 | Cœurdoux | Mochis | Gel | heart | #ff7f96 #d92a52 | aucun |
| 20 | Arc-en-mou | Mochis | À pois | cube | #ffa9d8 #7ac7ff | aucun |
| 21 | Fraisou | Fruits | À pois | heart | #ff5468 #c4152f | cap + seeds |
| 22 | Poirette | Fruits | Nervuré | pear | #cfe06a #8fae2c | stem |
| 23 | Citrus | Fruits | Lisse | lemon | #ffe14a #f2b200 | aucun |
| 24 | Pastek | Fruits | Marbré | slice | #ff5f6f #3aa655 | rind |
| 25 | Pêchou | Fruits | Nacré | ball | #ffb08a #ff6f61 | leaf |
| 26 | Anananas | Fruits | Alvéolé | tall | #ffcb3d #e08a12 | crownl + grid |
| 27 | Avocadou | Fruits | Pailleté | pear | #8fc25a #3d7a35 | pit |
| 28 | Cerisette | Fruits | Duveteux | heart | #e0244f #8c0f30 | cherry |
| 29 | Myrtil | Fruits | Granité | ball | #5f7fe0 #2c3f9c | crownl |
| 30 | Mandarin | Fruits | Gel | ball | #ff9a2e #d96500 | leaf |
| 31 | Miaoumou | Animaux | Gel | bun | #ffc78a #ff8fa8 | catE + whisk |
| 32 | Lapinou | Animaux | À pois | bun | #fff0f3 #ffa3bd | rabE |
| 33 | Oursmou | Animaux | Nervuré | bun | #c98d5a #f0c99a | bearE + muz |
| 34 | Grenouil | Animaux | Lisse | bun | #7fcf5c #3f9b4b | frogE |
| 35 | Cochonet | Animaux | Marbré | ball | #ffb0c4 #ff86a6 | catE + snout |
| 36 | Poussinou | Animaux | Nacré | ball | #ffe05a #ffb52e | tuft + beak |
| 37 | Pandoux | Animaux | Alvéolé | bun | #fbf7f2 #3b3340 | bearE + panda |
| 38 | Renardeau | Animaux | Pailleté | bun | #ff8a3c #ffd2a8 | catE + foxm |
| 39 | Axolo | Animaux | Duveteux | bun | #ffc2d6 #ff5f96 | gills |
| 40 | Koalou | Animaux | Granité | bun | #a9b4c4 #f2c6d3 | koaE + nose |
| 41 | Donutello | Pâtisserie | Granité | ball | #e8ac68 #ff7fb0 | icing |
| 42 | Cupcakou | Pâtisserie | Gel | frost | #ffb6d9 #6fc9e8 | wrap+chry |
| 43 | Macaronne | Pâtisserie | À pois | ball | #b9e6c8 #fff6dc | layer |
| 44 | Toastino | Pâtisserie | Nervuré | toast | #ffe2a8 #c97f35 | crust |
| 45 | Cookinou | Pâtisserie | Lisse | ball | #d9a05e #6b3a1c | aucun |
| 46 | Glaçouille | Pâtisserie | Marbré | bun | #ffe0ea #ff8fb4 | aucun |
| 47 | Pancakou | Pâtisserie | Nacré | gyoza | #f0b865 #c97a2a | butter |
| 48 | Croissou | Pâtisserie | Alvéolé | croi | #f2b056 #b9671f | ridge |
| 49 | Cornetto-mou | Pâtisserie | Pailleté | dome | #b8f0dc #6b3a1c | cone + chry |
| 50 | Gâteau-Roi | Pâtisserie | Duveteux | cube | #ffd1e3 #e0447c | king + layer |
| 51 | Pouli | Océan | Duveteux | dome | #ff8a70 #ffc7b0 | tent |
| 52 | Bullou | Océan | Granité | lemon | #ff9f3c #ffd15c | tail+fin |
| 53 | Balenou | Océan | Gel | gyoza | #5aa7e8 #2a6fc0 | tail+spout + belly |
| 54 | Étoilou | Océan | À pois | star | #ffb84a #ff7a3d | aucun |
| 55 | Méduline | Océan | Nervuré | dome | #c7b2ff #ff9fd6 | jelT |
| 56 | Crabichou | Océan | Lisse | gyoza | #ff5f4a #c42a1c | claws |
| 57 | Coquillou | Océan | Marbré | slice | #ffcfdc #e88aa6 | shel |
| 58 | Phoquette | Océan | Nacré | bun | #b9c8d6 #7d93a8 | flip + whisk |
| 59 | Tortilou | Océan | Alvéolé | bun | #6bbf8a #a8dd74 | turt + hex |
| 60 | Fugulu | Océan | Pailleté | ball | #ffd95c #d99a1c | spik + belly |
| 61 | Champi | Jardin | Pailleté | mush | #f04438 #ffe9cf | stemM + spot |
| 62 | Cactou | Jardin | Duveteux | tall | #5fb86a #ff7fb0 | arms + flwr |
| 63 | Pétaline | Jardin | Granité | bloom | #ff8fc0 #ffe06a | heart |
| 64 | Escargolo | Jardin | Gel | ball | #e8a45c #ffe0b0 | snail + swir |
| 65 | Coccinou | Jardin | À pois | ball | #f0382e #8a1410 | ant + bug |
| 66 | Abeillou | Jardin | Nervuré | ball | #ffd02e #ff9d00 | wing+ant + bee |
| 67 | Citrouillou | Jardin | Lisse | ball | #ff8a24 #c95a08 | stem + pump |
| 68 | Glandou | Jardin | Marbré | egg | #d99a52 #7d4a20 | acorn |
| 69 | Carotin | Jardin | Nacré | drop | #ff8f3a #d95f10 | crownl |
| 70 | Potiplante | Jardin | Alvéolé | bloom | #b8dc5c #c9683f | pot |
| 71 | Nuagelin | Ciel | Alvéolé | cloud | #f2f8ff #a9cdf2 | aucun |
| 72 | Stellou | Ciel | Pailleté | star | #ffe04a #ffaa00 | stars |
| 73 | Lunou | Ciel | Duveteux | moon | #ffe9a3 #e8b83c | stars |
| 74 | Solaris | Ciel | Granité | sun | #ffc21a #ff8a1c | rays |
| 75 | Arcadou | Ciel | Gel | cloud | #ffffff #c9e2ff | bow |
| 76 | Ploc | Ciel | À pois | drop | #5fb8f5 #2a78d0 | umbr |
| 77 | Zapino | Ciel | Nervuré | bolt | #ffd500 #ff9500 | aucun |
| 78 | Flocon | Ciel | Lisse | ball | #dff4ff #7fc4f0 | snow + scarf |
| 79 | Ballounet | Ciel | Marbré | egg | #ff6f7d #ffd0d6 | strg |
| 80 | Cométo | Ciel | Nacré | ball | #7fe3e0 #ffb84a | trail |
| 81 | Grognou | Monstres | Nacré | bun | #8a6fe0 #ffd15c | horns+feet + fangs |
| 82 | Cyclopin | Monstres | Alvéolé | ball | #6fd66a #3a9a48 | antn+feet + eye1 |
| 83 | Triclou | Monstres | Pailleté | pear | #ff9340 #c95208 | horns + eye3 |
| 84 | Poilus | Monstres | Duveteux | bun | #3fb8c9 #1f7f94 | armsM+feet + fangs |
| 85 | Mohawki | Monstres | Granité | cube | #f25f9a #ffe14a | mohk+armsM + patch |
| 86 | Fantomou | Monstres | Gel | ghost | #f2ecff #b9a6e8 | aucun |
| 87 | Gluant | Monstres | À pois | cloud | #9be03a #5fa312 | antn |
| 88 | Vampirou | Monstres | Nervuré | ball | #8f86a8 #3b2f52 | bat + fangs |
| 89 | Cornebouc | Monstres | Lisse | toast | #e0584a #fff0d0 | horns + patch |
| 90 | Titanou | Monstres | Marbré | egg | #4f7fe8 #ffb52e | mohk+feet + eye1 |
| 91 | Saturnin | Légendes | Marbré | ball | #ffb56b #b98cf0 | stars + ring |
| 92 | Ovnito | Légendes | Nacré | dome | #a8f0e0 #8b95b5 | antn + disc |
| 93 | Dragouf | Légendes | Alvéolé | egg | #62cf8e #f5f0dc | horns+bat + shelE |
| 94 | Licornia | Légendes | Pailleté | bun | #fff2fa #ff8fd0 | mane+catE + horn1 |
| 95 | Cristallin | Légendes | Duveteux | gem | #7fe0f5 #3a8fe0 | stars + facet |
| 96 | Robomou | Légendes | Granité | cube | #b9c6d6 #8ff0d0 | robo + scr |
| 97 | Phénixou | Légendes | Gel | drop | #ff6a2e #ffc21a | flam+bat + beak |
| 98 | Galaxou | Légendes | À pois | ball | #4a3fa8 #ff7fd0 | stars |
| 99 | Roi Dumpling | Légendes | Nervuré | gyoza | #ffe0b0 #e8a04a | king + pleat |
| 100 | Squishy Suprême | Légendes | Lisse | star | #ffc6f0 #8fe6ff | rays+king |

Personnages originaux seulement : ne reprendre aucun nom, logo ou modèle de marque existante.

## Sauvegarde

Un enregistrement par joueur :

| Champ | Type | Contenu |
|---|---|---|
| `id` | texte | Identifiant créé automatiquement |
| `n` | texte | Surnom du joueur |
| `tok` | nombre | Jetons disponibles |
| `st` | objet | Meilleures étoiles par niveau réussi ou essayé |
| `ow` | liste | Squishies adoptés, numérotés de 0 à 99 |
| `fav` | nombre | Squishy compagnon |
| `s0` | nombre | Niveau de départ (1 pour les nouveaux joueurs ; gardé pour les anciennes sauvegardes) |
| `acc` | liste | Accessoires portés par le compagnon (vide tant que les accessoires sont « Bientôt ») |
| `best` | objet | Record par mini-jeu : `{contrée: {p: points, f: score %, t: difficulté 0-9}}` |
| `t` | nombre | Moment de la dernière sauvegarde (millisecondes) |
| `del` | vrai ou absent | Joueur effacé |

- Prototype : `localStorage`, clé `squishy-calcul-v1`, objet `{ps:{id:joueur}, cur, mute}`.
- Dans Claude : copie privée dans `data/users/<id>/`. Hors de Claude, `window.claude` n’existe pas et le jeu continue avec le navigateur seul.
- Fusion de deux appareils : le plus récent fixe jetons, surnom et compagnon ; meilleures étoiles ; union des collections.
- Les sauvegardes existantes doivent rester lisibles après chaque mise à jour.

## Images de référence

À déposer dans `references/`. Déjà fournies : `00`, `01` et `15`.

- `references/00-carte-du-monde-a.jpg` : Carte du monde (disposition de l’île et des contrées ; inspiration seulement)
- `references/01-village-a.jpg` : Le petit village (style visé pour tout le rendu 3D)
- `references/02-foret-a.jpg` : La forêt moelleuse
- `references/03-verger-a.jpg` : Le verger géant
- `references/04-montagnes-a.jpg` : Les montagnes
- `references/05-bonbons-a.jpg` : La contrée des bonbons
- `references/06-lagon-a.jpg` : Le lagon
- `references/07-champignons-a.jpg` : Le jardin des champignons
- `references/08-nuages-a.jpg` : Les îles de nuages
- `references/09-volcan-a.jpg` : Le volcan des monstres
- `references/10-chateau-a.jpg` : Le château ultime
- `references/11-chemin-a.jpg` : Chemin et pastilles
- `references/12-squishies-a.jpg` : Style des squishies
- `references/13-boutique-a.jpg` : Boutique
- `references/14-jetons-a.jpg` : Jetons et trophées
- `references/15-ambiance-a.jpg` : Ambiance générale et couleurs (canyon : exemple de lumière et de détails)

## Étapes proposées

1. **Tester avec des enfants** : Noter où ils bloquent, s’ennuient ou gagnent trop vite. Ajuster l’onglet Jetons.
2. **Réunir les images de référence** : Au moins une image par contrée et deux pour les squishies.
3. **Séparer le code en modules** : Moteur de calcul, économie, sauvegarde, carte, squishies et écrans dans des fichiers distincts, avec des tests du moteur de calcul.
4. **Refaire les contrées** : Une contrée à la fois, selon les images, sans ralentir un téléphone moyen.
5. **Squishies en 3D** : Commencer par une famille, valider le style, puis faire les neuf autres. Fait : les 100.
6. **Transitions et finale** : Arrivée dans chaque contrée, scène du château au niveau 100, musique.
7. **Comptes et version publique** : Compte parent, sauvegarde en ligne, hébergement.

## Décisions ouvertes

- **Usage familial ou site public ?** : Le navigateur suffit en famille. Un site public demande des comptes, un hébergement et des règles de vie privée.
- **Données des enfants** : Au Québec, la Loi 25 demande en général l’accord d’un parent pour les renseignements d’un enfant de moins de 14 ans. À faire valider avant une version publique.
- **Noms et personnages** : Garder des personnages originaux. NeeDoh est une marque : s’inspirer du style mou, sans reprendre le nom, le logo ni un modèle précis.
- **Âge visé** : Fixe la difficulté de départ et la taille des textes.
- **Nom final du jeu** : « Squishy Calcul » est un nom de travail, sans vérification de disponibilité.

## Consignes pour Claude Code

1. Lire ce document et `index.html`, puis proposer un plan avant de coder.
2. Séparer les données (niveaux, jetons, squishies, contrées) du code d’affichage.
3. Tester automatiquement le moteur : chaque niveau donne 10 calculs justes, entiers et positifs.
4. Vérifier sur un écran de téléphone de 390 px, au doigt et au clavier, et avec les animations réduites.
5. Demander l’accord avant d’ajouter un compte, un suivi ou un service externe : les joueurs sont des enfants.
