# Images du scénario Maison : liste et prompts pour Gemini

## Méthode (pour garder les mêmes personnages partout)

1. Travaillez dans **une seule conversation Gemini**.
2. Générez d'abord la **planche de personnages** (prompt P0), validez-la, puis **joignez-la à chaque prompt** suivant en ajoutant : « Utilise exactement les mêmes personnages que sur la planche jointe (visage, coiffure, vêtements, couleurs). »
3. Chaque prompt rappelle aussi les 2-3 signes distinctifs du personnage, au cas où la planche serait ignorée.
4. Collez le bloc **STYLE** en tête de chaque prompt.
5. Gemini ne respecte pas toujours le ratio : demandez du 3:2, puis recadrez à **1000 × 707 px** (ratio 1,41). Les images « grand format » font 2000 × 1414 px, et la carte 1414 × 2000 px (portrait).
6. **Texte dans les images** : Gemini fait des fautes. Les images avec énigme (13, 205, 35, 27, 77, 81, map) sont à vérifier de près. Au moindre doute, générez-les sans texte et ajoutez le texte dans Canva avec les chaînes exactes données ci-dessous.
7. Les personnages des images 149 à 156 étaient découpés sur fond blanc. Gardez un fond blanc uni.

**STYLE (à coller en tête de chaque prompt)**
> illustration semi-réaliste façon bande dessinée « ligne claire » moderne (ambiance polar léger et comédie familiale), proportions d'adultes réalistes, visages expressifs et crédibles, contours fins, palette chaude légèrement désaturée, lumière d'ambiance et ombres douces avec un peu de texture, détails soignés dans les décors, aucun aspect enfantin ni mignon, aucun filigrane, aucun texte autre que celui demandé. Format paysage 3:2.

## Fiche des personnages

| Personnage | Signes distinctifs (à ne jamais changer) |
|---|---|
| **Papi Jack** | Grand-père d'environ 75 ans, cheveux blancs courts, **grosse barbe blanche fournie**, chemise crème, gilet tricoté bleu canard, pantalon marron, pantoufles. Jeune (photo de 1978) : même visage, cheveux et barbe brun foncé. |
| **Mika** | Oncle bricoleur d'environ 45 ans, **longs cheveux châtains lisses, bandeau bleu sur le front, petites lunettes rondes à monture verte**, t-shirt turquoise avec une grande fleur rose, pantalon marron à pattes d'éléphant. |
| **Ruf** | Chien de Mika : **gris bleuté, poitrail blanc, collier bleu**, oreilles rabattues, air content. |
| **Josette** | Tante d'environ 50 ans qui dirige la famille : **cheveux noirs en chignon haut avec frange droite, lunettes noires rectangulaires**, boucles d'oreilles créoles, rouge à lèvres, blazer rouge à revers bleus, chemisier blanc, jupe droite rouge, escarpins bleus. |
| **Gérard** | Oncle barman d'environ 60 ans : **cheveux gris courts coiffés en arrière, rasé**, grand sourire, gilet gris-marron sur chemise blanche, cravate foncée, pantalon noir. |
| **Julian** | Cousin d'environ 28 ans : **casquette noire sans inscription, barbe brune courte**, t-shirt violet foncé, pantalon orange. |
| **Aude** | Cousine d'environ 30 ans : **peau brune foncée, cheveux noirs en deux nattes avec petits nœuds orange**, t-shirt orange, salopette vert-bleu (teal), grand sourire. |
| **Le petit neveu** | Garçon de 6 ans : cheveux bruns en bataille, **casquette de police beaucoup trop grande, badge doré en carton**, chemise bleue, menottes en plastique à la ceinture, air très sérieux. |
| **Hamlet** | **Cheval à bascule blanc grandeur nature** (aussi haut qu'un adulte), bois massif dont la peinture s'écaille par endroits, crinière et queue grises en laine, selle rouge, œil rond bleu, deux patins courbes en bois. |

## Liste des images

**À garder telles quelles (génériques)** : `img12` (trousseau), `img15` (Ruf), `img72` (facture), `img90` (clé), `img97` (empreintes), `img98` (mode d'emploi du van), `rules`, `addhint`, `removehint`, `noway`, `timeout`. `img14` (affiche « Hamlet, la comédie musicale ») peut rester, car la tête de cheval blanc convient.

**À refaire** (nom du fichier, étape) :

| Fichier | Étape(s) | Contenu |
|---|---|---|
| `img0` | 0 | Hall d'entrée |
| `img1` | 1 | Salon, coin d'Hamlet vide |
| `img2` | 2 | Photo de famille |
| `img3` | 3 | Garage |
| `img4` | 4 | Jack dans la salle de bain |
| `img5` | 5 | Chambre de Josette |
| `img6` | 6 | Mika et Ruf au garage |
| `img6B` | 47, 144 | Mika et Ruf, caisse de décorations |
| `img7` | 7 | Canapé du salon |
| `img9` | 9 | Julian près du canapé |
| `img9bis` | 56 | Julian avec son bracelet |
| `img11` | 11 | Salle de bain, Jack au loin |
| `img16` | 16, 57, 59 | Josette dans sa chambre |
| `img58` | 58 | Josette qui avoue |
| `img20` | 20 | Buffet-bar de la salle à manger |
| `img23` | 23 | Gérard au buffet |
| `img23B` | 21, 24 | Gérard au buffet avec les chips |
| `img25` | 25 | Coin coloriage, voiture de police en carton |
| `img26` | 26 | Entrée de la cabane de coussins |
| `img28` | 28, 40, 41 | Cabane, premier virage |
| `img34` | 34 | Cabane, deuxième virage |
| `img40` | (inutilisée par l'étape 40) | Cabane, sortie en vue |
| `img31`, `img38`, `img39`, `img45` | 31, 38, 39, 45 | Manteaux de Gérard, Jack, Mika, Josette (vestiaire) |
| `img42` | 42 | Porte du vestiaire |
| `img43` | 43, 54 | Intérieur du vestiaire (4 manteaux cliquables) |
| `img44` | 44 | Caisse de décorations |
| `img52` | 52 | Porte de la cuisine |
| `img53` | 53 | Cuisine, grand placard à clavier |
| `img55` | 55 | Intérieur du grand placard |
| `img71` | 71 | Porte de la chambre d'Aude |
| `img83` | 83 | Chambre d'Aude |
| `img73` | 73 | Toilettes |
| `img74` | 74, 75 | Jack aux toilettes |
| `img79` | 79 | Derrière la maison, portillon ouvert |
| `img80` | 80 | Aude |
| `img92`, `img93` | 92, 93 | Van dans la rue |
| `img99` | 99 | Finale (2000 × 1414) |
| `img149`, `img150` à `img155`, `img156` | 149 à 156 | Petit neveu policier et avis de recherche |
| `img13` | 13 | Affiche des décorations |
| `img205` | 205 | Post-it de Mika |
| `img35` | 35 | Journal d'Aude |
| `img27` | 27 | Calendrier des anniversaires |
| `img18` | 18 | Polaroïd de Papi Jack, 1978 |
| `img48` | 48 | Bracelet de festival |
| `img77` | 77 | Agenda de Josette |
| `img81` | 81 | Plan de la maison (2000 × 1414) |
| `img84` | 84 | Smartphone, application de localisation |
| `img76` (optionnelle, absente chez Hamlet aussi) | 76 | Carnet de Papi |
| `map` | Carte | Plan des lieux (1414 × 2000) |

## Prompts

> **Caisses** : `img44` (caisse de décorations) reprend la caisse déjà dessinée sur `img6B` (Mika) ; `img17` (caisse de chips) reprend celle d'`img23B` (Gérard). Joindre ces images à la génération.

> **Décor commun à toutes les scènes d'intérieur** : c'est la maison de Papi Jack. Maison de famille sobre et actuelle (mobilier simple, couleurs chaudes, quelques touches de vieux souvenirs), pièces aérées et peu chargées : peu d'objets, surfaces dégagées, uniquement les éléments utiles à la scène. Josette et Aude dorment dans des chambres d'amis.

### P0. Planche de personnages (à générer en premier)

```
Crée une planche de personnages (character sheet) pour un jeu d'enquête familial pour adultes, à l'humour décalé, à utiliser comme référence visuelle unique pour toutes les illustrations du jeu.

STYLE : illustration semi-réaliste façon bande dessinée « ligne claire » moderne (ambiance polar léger et comédie familiale), proportions d'adultes réalistes (corps de 7,5 têtes de haut, pas de grosse tête ni de grands yeux), visages expressifs, crédibles et individualisés avec des rides et traits de caractère, contours fins, palette chaude légèrement désaturée, lumière d'ambiance et ombres douces avec un peu de texture, aucun aspect enfantin ni mignon, aucun filigrane, aucun texte autre que celui demandé. Fond blanc uni. Format paysage 3:2.

COMPOSITION : tous les personnages debout, de face, de la tête aux pieds, bien séparés, alignés sur une seule rangée de gauche à droite dans cet ordre : Julian, Aude, Josette, Mika, Hamlet (le cheval à bascule), Papi Jack, Gérard. Devant, au premier plan : le petit neveu et le chien Ruf. Le prénom de chaque personnage est écrit en petit sous lui, en police simple et lisible. Aucun autre texte.

PERSONNAGES (respecter exactement ces descriptions, ne rien inventer d'autre) :
- Julian : cousin d'environ 28 ans, casquette noire sans aucune inscription, barbe brune courte, t-shirt violet foncé, pantalon orange, baskets, sourire détendu.
- Aude : cousine d'environ 30 ans, peau brune foncée, cheveux noirs coiffés en deux nattes avec de petits nœuds orange, t-shirt orange, salopette vert-bleu (teal), sourire franc, mains sur les hanches.
- Josette : tante d'environ 50 ans qui dirige la famille, cheveux noirs en chignon haut avec frange droite, lunettes noires rectangulaires, boucles d'oreilles créoles dorées, rouge à lèvres, blazer rouge à revers bleus, chemisier blanc, jupe droite rouge, escarpins bleus, allure stricte mais souriante.
- Mika : oncle bricoleur d'environ 45 ans, longs cheveux châtains lisses, bandeau bleu sur le front, petites lunettes rondes à monture verte, t-shirt turquoise avec une grande fleur rose, pantalon marron à pattes d'éléphant, style hippie décontracté.
- Hamlet : vieux cheval à bascule en bois blanc, de la taille d'un adulte, dont la peinture blanche s'écaille par endroits, crinière et queue grises en laine, selle rouge, grand œil rond bleu, deux patins courbes en bois, aspect ancien et attachant d'objet de famille de trois générations.
- Papi Jack : grand-père d'environ 75 ans, cheveux blancs courts, grosse barbe blanche fournie, chemise crème, gilet tricoté bleu canard, pantalon marron, pantoufles, sourire chaleureux, visage marqué par l'âge.
- Gérard : oncle barman d'environ 60 ans, cheveux gris courts coiffés en arrière, visage rasé, gilet gris-marron sur chemise blanche, cravate foncée, pantalon noir, allure de barman élégant.
- Le petit neveu : garçon de 6 ans aux proportions d'enfant réaliste, cheveux bruns en bataille, casquette de police beaucoup trop grande pour lui, badge doré en carton sur la poitrine, chemise bleue, menottes en plastique à la ceinture, air très sérieux. Il est le plus petit de tous.
- Ruf : chien de Mika, gris bleuté, poitrail blanc, collier bleu, oreilles rabattues, air content, assis à côté du petit neveu.

Chaque personnage doit rester parfaitement reconnaissable (visage, coiffure, vêtements, couleurs), car cette planche servira de référence pour tous les dessins suivants.
```

### Scènes et personnages (1000 × 707)

**img0, hall d'entrée.** [STYLE] Hall d'entrée sobre et lumineux, vue de face : porte d'entrée avec vitrage, porte-manteaux mural avec un seul manteau, petit meuble bas avec un trophée de pétanque, miroir simple, meuble à chaussures, tapis, miroir, une guirlande de fête et quelques ballons. Personne. Lumière du soir.

**img1, salon, coin d'Hamlet.** [STYLE] Coin d'un salon familial : au milieu d'un tapis rond, une grande place vide avec quatre empreintes d'appui de patins de cheval à bascule, un fauteuil, une plante, un cadre au mur, une étagère, de la poussière dorée dans un rayon de soleil. Ni cheval, ni personne.

**img2, photo de famille.** [STYLE] Photo de groupe de famille sur fond de fête (guirlandes, ballons, confettis). Sept protagonistes debout, alignés de gauche à droite : Julian, Aude, Josette, Mika, Hamlet (le cheval à bascule grandeur nature), Papi Jack, Gérard. Le prénom de chacun est écrit en petit au-dessus de lui. Titre en script en haut : « Retrouvailles de famille ». Personnages conformes à la planche jointe.

**img3, garage.** [STYLE] Intérieur de garage de famille : établi en bois chargé d'outils, panneau d'outils au mur, boîtes en désordre, vélo, échelle, grande porte de garage entrouverte, une machine à café en réparation sur l'établi. Personne.

**img4, Jack dans la salle de bain (à faire APRÈS img11, joindre img11).** [STYLE] Même salle de bain que l'image jointe img11 (même pièce, mêmes meubles, même carrelage), vue plus rapprochée : Papi Jack (barbe blanche fournie, gilet bleu canard) au premier plan, serpillière dans une main, seau jaune à ses pieds, l'autre main ouverte vers l'avant en s'adressant au visiteur, souriant. Personnage conforme à la planche jointe.

**img5, chambre de Josette.** [STYLE] Chambre d'amis très ordonnée dans la maison d'un grand-père, au décor classique et intemporel (maison de famille, sans aucun appareil électronique moderne : ni ordinateur, ni écran, ni télévision), papier peint à motifs, couvre-lit en crochet, tapis : lit fait au carré, secrétaire en bois ancien avec une lampe de bureau à abat-jour en tissu, un buvard, un téléphone filaire à cadran et un classeur, grand tableau mural de planning de repas (sans texte lisible), étagère de romans, fenêtre, horloge. Personne.

**img6, Mika et Ruf au garage.** [STYLE] Même garage que img3, même cadrage. Mika (longs cheveux châtains, bandeau bleu, lunettes rondes vertes, t-shirt turquoise à fleur rose, pantalon à pattes d'éléphant), adossé à l'établi, un tournevis à la main, souriant, et Ruf (chien gris bleuté, poitrail blanc, collier bleu) assis à ses pieds. Personnages conformes à la planche jointe.

**img6B, Mika, Ruf et la caisse.** [STYLE] Même scène que img6, avec en plus une caisse en carton ouverte posée à côté de Mika, pleine de décorations de fête colorées : guirlandes roses, lampions verts, banderole jaune, ballons orange, serpentins bleus, confettis violets.

**img7, canapé.** [STYLE] Grand canapé de salon vu de face, coussins en désordre, plaid, jouets d'enfants au sol, table basse avec crayons. Personne.

**img9, Julian.** [STYLE] Même scène que img7. Julian (casquette noire, barbe brune courte, t-shirt violet foncé, pantalon orange) debout à côté du canapé, bras croisés, sourire détendu. Personnage conforme à la planche jointe.

**img9bis, Julian et son bracelet.** [STYLE] Même scène que img9. Julian porte un bracelet de festival en papier jaune au poignet gauche qu'il montre avec un grand soulagement.

**img11, salle de bain (à faire AVANT img4).** [STYLE] Salle de bain familiale, vue de face, la même salle de bain : carrelage blanc et bleu-gris, baignoire à gauche, vasque avec miroir rond au fond, serviettes bleues sur un porte-serviettes, tapis de bain, porte à droite. Tout au fond, minuscule, Papi Jack passe la serpillière, un seau jaune à côté de lui. Personnage conforme à la planche jointe.

**img16, Josette.** [STYLE] Même chambre que img5. Josette (chignon noir avec frange, lunettes noires, blazer rouge à revers bleus) debout au centre, souriante, les mains le long du corps. Personnage conforme à la planche jointe.

**img58, Josette avoue.** [STYLE] Même image que img16, mais Josette est confuse et émue : yeux rouges, grosses larmes de crocodile, un mouchoir à la main.

**img20, buffet-bar.** [STYLE] Grand buffet de salle à manger transformé en bar de fête : bouteilles, verres, carafes, bol de cacahuètes, machine à café, trois tabourets hauts, ardoise de menu au mur (sans texte lisible), étagère avec bocaux. Personne.

**img23, Gérard au buffet.** [STYLE] Même scène que img20. Gérard (cheveux gris courts, gilet gris-marron, chemise blanche, cravate foncée) debout à gauche, grand sourire. Personnage conforme à la planche jointe.

**img23B, Gérard et les chips.** [STYLE] Même image que img23, avec en plus une caisse en carton ouverte pleine de paquets de chips posée sur le comptoir.

**img25, coin coloriage.** [STYLE] Bout d'une grande table de salle à manger : une immense voiture de police en carton coloriée au feutre (bleu et blanc, gyrophare fait d'un rouleau de papier toilette, « POLICE » écrit de travers). Crayons de couleur et feutres éparpillés. Personne.

**img26, entrée de la cabane.** [STYLE] Entrée d'une immense cabane de coussins, de couvertures et de chaises dans un salon, en perspective : un tunnel sous un drap. Au sol, un mouchoir blanc brodé de petites fleurs. Deux flèches en carton dessinées au feutre.

**img28, cabane 1.** [STYLE] Intérieur de la cabane de coussins à quatre pattes : un couloir étroit entre des piles de coussins et des couvertures tendues, lumière filtrée par des draps colorés, le passage tourne à droite.

**img34, cabane 2.** [STYLE] Même cabane, plus loin : le passage tourne à gauche sous un drap tendu entre deux chaises.

**img40, cabane 3.** [STYLE] Même cabane : un passage plus large sous une table basse, une lumière vive au fond, le passage tourne à gauche.

**img31, manteau de Gérard.** [STYLE] Manteau gris-brun accroché à une patère en bois, étiquette « Gérard », une lettre pliée dépasse de la poche. Fond blanc.

**img38, manteau de Jack.** [STYLE] Manteau beige accroché à une patère, étiquette « Jack », poches gonflées (mouchoir, boule de pétanque, petit carnet à fermoir). Fond blanc.

**img39, poncho de Mika.** [STYLE] Poncho coloré à une patère, étiquette « Mika », au sol seulement un chapeau et des bottes de cow-boy. Fond blanc.

**img45, manteau de Josette.** [STYLE] Manteau rouge à revers bleus à une patère, étiquette « Josette », grand sac à main rempli de livres de poche. Fond blanc.

**img42, porte du vestiaire.** [STYLE] Au bout d'un passage entre coussins, porte fermée avec écriteau fait main « Vestiaire » et serrure visible. Personne.

**img43, intérieur du vestiaire (zones cliquables).** [STYLE] Vestiaire vu de face : barre à patères, banc bas, chaussures. Quatre manteaux bien séparés centrés à environ 8 % / 45 %, 23 % / 45 %, 81 % / 45 %, 97 % / 45 % (largeur / hauteur depuis le coin haut gauche). Personne.

**img44, caisse de décorations.** [STYLE] Une caisse en carton ouverte, fond blanc, remplie de six types de décorations de couleurs précises : guirlandes de fanions ROSES (#F06292), lampions VERTS (#0c9411), banderole JAUNE (#fafa1e), bouquet de ballons ORANGE (#ff8d0d), rouleaux de serpentins BLEUS (#0b30d9), confettis VIOLETS (#7B1FA2).

**img52, porte de la cuisine.** [STYLE] Porte blanche fermée de cuisine dans un couloir clair, serrure visible, pancarte en papier « Interdit aux gourmands » scotchée, trace de farine. Personne.

**img53, cuisine et grand placard.** [STYLE] Cuisine vue de face : plan de travail, hotte, évier. Au fond, un grand placard haut blanc avec, fixé sur la porte, un clavier à six boutons de couleur (rose, vert, jaune, orange, bleu, violet) et un post-it rose collé dessus. Personne.

**img55, intérieur du grand placard (joindre img53, img44 et img23B).** [STYLE] Même placard qu'img53, porte grande ouverte : étagères avec vaisselle et boîtes de gâteaux, la caisse de décorations d'img44 sur une étagère et la caisse de chips d'img23B sur une autre, bien visibles. Personne.

**img71, porte de la chambre d'Aude.** [STYLE] Porte de chambre fermée dans un couloir, pancarte accrochée à la poignée « Frapper avant d'entrer (et attendre) », plante en pot. Personne.

**img83, chambre d'Aude.** [STYLE] Chambre d'Aude : lit, bureau en bois couvert de livres et de pots à crayons, étagère qui croule sous les livres, calendrier mural et cahier ouvert (sans texte lisible), plantes suspendues. Personne.

**img73, toilettes.** [STYLE] Toilettes minuscules vus de face : cuvette, dérouleur de papier, panier plein de journaux et de magazines, petit tableau de plage, désodorisant, pancarte « Occupé » accrochée à la porte. Personne.

**img74, Jack aux toilettes.** [STYLE] Même scène que img73. Papi Jack (barbe blanche, gilet bleu canard), debout à la porte, journal plié sous le bras, doigt sur les lèvres, air détendu et un peu gêné. Personnage conforme à la planche jointe.

**img79, derrière la maison (étapes 8 et 79, joindre la planche).** [STYLE] Jardin à l'arrière, vue de face : portillon en bois fermé par un gros cadenas à code bien visible, pelouse, haie, table de jardin, établi avec copeaux et ciseau (sans licorne), et au fond Aude allongée dans un hamac en train de lire (conforme à la planche). Jardin sobre, peu chargé. Aucun autre personnage.

**img80, Aude.** [STYLE] Même jardin, le portillon ouvert derrière. Aude (peau brune, deux nattes à nœuds orange, t-shirt orange, salopette vert-bleu), mains sur les hanches, souriante. Derrière elle, une licorne en bois à moitié sculptée sur un établi, copeaux au sol, un ciseau à la main. Personnage conforme à la planche jointe.

**img92, van dans la rue.** [STYLE] Rue résidentielle, trottoir gris. Un van de location crème à bandes rouges, vu de côté. À travers la vitre, la tête d'Hamlet (cheval à bascule blanc, crinière grise).

**img93, van qui grille.** [STYLE] Même van, plan plus serré sur l'arrière : étincelles et petite fumée noire à la base, la tête d'Hamlet toujours à la fenêtre.

**img99, finale (2000 × 1414).** [STYLE] Même van, hayon arrière baissé en rampe, Hamlet (cheval à bascule blanc, grandeur nature) glisse sur la rampe. À gauche, le mot « Bravo » en grandes lettres rouges manuscrites. Quelques confettis. Trottoir gris en bas, fond blanc.

**img149, le petit neveu policier et les six avis (zones cliquables).** [STYLE] Fond blanc. À gauche, le petit neveu (casquette de police trop grande, badge doré en carton, bras croisés, très sérieux) devant une pile de coussins. À droite, six avis de recherche, en grille de 3 colonnes × 2 lignes, occupant environ : colonnes à 37-52 %, 56-71 % et 74-90 % de la largeur, rangées à 6-34 % et 48-76 % de la hauteur. Titre de chaque avis : « RECHERCHÉ ». Portraits dessinés par le petit neveu : dessins d'enfant naïfs aux crayons de couleur et feutres, traits maladroits mais reconnaissables (ligne 1 Aude, Josette, Julian ; ligne 2 Gérard, Jack, Mika). Prénom écrit sous chaque portrait en capitales d'enfant. Seuls ces portraits sont naïfs, le reste est semi-réaliste. Personnages conformes à la planche jointe.

**img150 à img155.** Même image que img149, mais un seul avis de recherche est visible, agrandi, à droite : 150 Aude, 151 Josette, 152 Julian, 153 Gérard, 154 Jack, 155 Mika. Les portraits sont dessinés par le petit neveu : dessin d'enfant naïf aux crayons de couleur, titre et prénom en capitales d'enfant (seule exception au style adulte). Le plus simple est de retirer les autres avis de img149 dans un éditeur.

**img156.** [STYLE] Fond blanc. À gauche, le petit neveu devant sa pile de coussins. À droite, les quatre objets REPRIS À L'IDENTIQUE des images jointes : clé de voiture avec télécommande (img90, en haut au centre), agenda bordeaux (img77, en haut à droite), plan de maison (img81, en bas au centre), smartphone (img84, en bas à droite). Joindre planche + img149 + img77 + img81 + img84 + img90.

### Objets et documents

**img13, affiche des décorations (énigme des couleurs).** [STYLE] Un grand papier orange collé au mur avec deux bandes de scotch, six cases en 2 colonnes × 3 lignes. Chaque case : une illustration de la décoration dans sa couleur, avec le texte exact à côté.
- rose : guirlande de fanions : « 2 guirlandes pour 3 portes »
- vert : lampion : « 1 lampion pour 5 chaises »
- jaune : banderole : « 1 banderole pour 2 murs »
- orange : bouquet de ballons : « 1/2 bouquet par fenêtre »
- bleu : rouleau de serpentins : « 1 rouleau par table »
- violet : paquet de confettis : « 1 paquet pour 3 enfants »

Couleurs exactes : rose #F06292, vert #0c9411, jaune #fafa1e, orange #ff8d0d, bleu #0b30d9, violet #7B1FA2.

**img205, post-it de Mika (énigme des couleurs).** [STYLE] Un post-it turquoise épinglé d'une punaise jaune, écriture cursive noire, texte exact :
« Ordre de la tournée : / 3 portes / 15 chaises / 2 murs / 2 fenêtres / 2 tables / 3 enfants », signé « Mika » en bas à droite.

**img35, journal d'Aude (énigme de la date).** [STYLE] Un cahier à spirale à couverture rose, ouvert, deux pages d'écriture manuscrite avec de grosses taches de café et d'eau. Page de gauche, tout en haut : « 04 », puis une tache qui cache le mois, puis « 2019 ». Texte : « Cher journal, Quelle soirée ! On a fêté l'anniversaire de Gérard et j'ai enfin remporté le concours du meilleur cadeau : mon marque-page en bois a battu la cravate de Josette. Julian fait la tête et Papi est très fier de moi. » Page de droite : « Je suis extrêmement satisfaite de cette victoire. Gérard a soufflé ses bougies en trois fois. Vivement l'année prochaine ! » Le mois ne doit apparaître nulle part.

**img27, calendrier des anniversaires (énigme de la date).** [STYLE] Une grande feuille avec un cadre orange tracé au pinceau, légèrement penchée, titre « Fêtes de famille », six mois soulignés en orange, chacun avec un événement en brun :
- Février : crêpes de la Chandeleur
- Mars : anniversaire de Papi
- Avril : chasse aux œufs de Pâques
- Mai : brunch de la fête des mères
- Juin : barbecue de la fête des pères
- Juillet : pique-nique du 14 juillet

**img18, polaroïd de 1978 (génère lui-même la version jeune, joindre la planche).** [STYLE] Le personnage de cette photo est Papi Jack (le grand-père à barbe blanche et gilet bleu canard de la planche jointe) mais à 28 ans, dans les années 1970 : mêmes traits du visage, cheveux courts et barbe brun foncé à la place du blanc, polo bleu clair, pantalon blanc. Une photo polaroïd légèrement penchée, aux couleurs un peu passées : le jeune Papi Jack, souriant et fier, sur la plus haute marche d'un podium n° 1, tient un trophée doré et des boules de pétanque, ciel bleu. Une banderole orange en haut avec le texte exact « CONCOURS NATIONAL DE PÉTANQUE 1978 ». L'année 1978 doit être parfaitement lisible. Un seul personnage sur la photo. Fond blanc uni autour du polaroïd.

**img48, bracelet de festival.** [STYLE] Un bracelet de festival en papier jaune fluo, fermé en anneau avec un adhésif, posé à plat. Au milieu du bracelet, le nom « Rock'stival » est imprimé en gros, en lettres noires de style rock (anguleuses, légèrement irrégulières). Le bracelet est légèrement ouvert pour qu'on voie l'intérieur : à l'intérieur, en petit, le prénom « Julian » est écrit à la main au marqueur noir, comme griffonné par le propriétaire. Aucun autre texte.


**img77, agenda de Josette (énigme du plan).** [STYLE] Un agenda à couverture bordeaux ouvert. Page de gauche : page lignée avec le titre manuscrit « À ne pas oublier » suivi de quelques notes cursives (« appeler le traiteur », « vérifier les chaises », « chauffage salle à manger ») dont deux cochées, un marque-page en ruban, aucune case ni tableau vide. Page de droite : écriture cursive noire, texte exact :
« 08h00 Courses dans le hall d'entrée / 09h00 Gratin et couverts en cuisine / 10h00 Planning des repas dans ma chambre / 11h00 Inspection de la chambre d'Aude / 12h00 Rangement des manteaux au vestiaire / 13h00 Dépannage avec Mika au garage / 14h00 Dressage de la table dans la salle à manger / 15h30 Lecture au salon, près d'Hamlet ».

**img81, plan de la maison (2000 × 1414, énigme du schéma).** [STYLE] Un plan roulé sur fond blanc montrant neuf pièces en grille de 3 × 3, chacune une petite vignette reconnaissable à son mobilier. Ligne 1 : hall d'entrée (porte et porte-manteaux), salle à manger (table), salon (canapé). Ligne 2 : cuisine (plaques de cuisson), salle de bain (baignoire), garage (outils). Ligne 3 : chambre de Josette (lit et lunettes), chambre d'Aude (lit et livres), vestiaire (porte-manteaux). Des chemins marron relient les pièces. Obligatoires : hall-cuisine, cuisine-chambre de Josette, chambre de Josette-chambre d'Aude, chambre d'Aude-vestiaire, vestiaire-garage, garage-salle à manger, salle à manger-salon. Fausses pistes autorisées : hall-salle à manger, cuisine-salle de bain, salle de bain-chambre d'Aude. Pas de numéros.

**img84, smartphone.** [STYLE] Un smartphone droit, écran ouvert sur une application « Où est mon van ? » : plan vu de dessus d'un quartier avec une maison et une rue, une épingle rouge sur la rue devant la maison, un bouton bleu « Localiser » en bas.

**img76 (optionnelle).** [STYLE] Un petit carnet intime à couverture de cuir brun, fermé par un cadenas à code à quatre chiffres (quatre molettes), fond blanc.

**map (1414 × 2000, portrait).** [STYLE] Un « Plan des lieux » vu de dessus, titre manuscrit « Plan des lieux » sur bandeau beige en haut, rose des vents en haut à droite. Plan d'une maison : ligne 1 hall d'entrée, salle à manger, salon ; ligne 2 cuisine, salle de bain avec WC à côté, garage ; ligne 3 chambre de Josette, chambre d'Aude, vestiaire. Une rue devant, en haut (extérieur avant), un jardin derrière, en bas (extérieur arrière). Chaque pièce porte une lettre. Légende en bas à gauche, ordre alphabétique : A vestiaire, B chambre d'Aude, C chambre de Josette, D cuisine, E devant la maison, F derrière la maison, G garage, H hall d'entrée, I salle à manger, J salle de bain, K salon, L toilettes (WC).


**img19, carte de la bibliothèque des Romantiques.** [STYLE] Carte d'abonné en carton crème, cœur stylisé, petite photo d'identité de Josette en haut à gauche (conforme à la planche jointe), texte « BIBLIOTHÈQUE DES ROMANTIQUES », « Carte d'abonnée », « Josette », tableau de prêts tamponnés en bleu, dernier tampon sans date de retour. Fond blanc.

**img91, photo d'Hamlet tout neuf.** [STYLE] Même style que les autres images (pas d'effet photo ancienne), fine bordure blanche. Les six personnages de la planche tels qu'ils étaient il y a trente ans (vêtements différents, années 1990, sans le petit neveu (pas encore né) ni personne d'autre que les six ; Aude est un bébé dans les bras d'un adulte ; Josette sans lunettes, tenue jeune) posent autour d'Hamlet tout neuf et étincelant, salon des années 1990. Joindre planche P0 + img99.

**img10, livre de la bibliothèque des Romantiques.** [STYLE] Roman d'amour de poche en biais, couverture bordeaux avec cœur doré et titre « Un cœur à bascule », tampon rond bleu « BIBLIOTHÈQUE DES ROMANTIQUES » sur la tranche, étiquette de cote. Fond blanc.

**img72a, img72b.** [STYLE] Pages quadrillées jaunies du carnet de Papi (listes de courses, scores de pétanque, rendez-vous), sans aucun indice.
