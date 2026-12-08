# Déclinaisons « campus », « entreprise » et « maison » du scénario Hamlet

Trois scénarios dérivés de `game/scenarios/hamlet/` : `campus` (université, ton léger et humoristique, public étudiant) et `entreprise` (Phoenix Tech, ton plus thriller sans être glauque, public salariés) et `maison` (maison d'un particulier, ton familial et drôle, public famille et amis).

**Mécanique strictement identique à Hamlet** : mêmes 80 étapes (32 lieux, 25 objets, 23 personnes), mêmes identifiants, mêmes QR codes (`code`), mêmes cadenas et codes, mêmes `toAdd` / `toRemove` / `needBefore` / `toAssociate` / `replaceBy`, même minuteur (2 h), mêmes règles et indices. Seuls les textes (`name`, `description`, `hint`), le titre et l'introduction ont changé. Les noms de fichiers d'images sont conservés.

## Transposition

| Hamlet (ferme) | Campus | Entreprise |
|---|---|---|
| Ranch du Phoenix | Campus du Phoenix | Phoenix Tech |
| Hamlet, le cheval disparu | **Pégase**, mascotte (costume de cheval ailé blanc) | **Hamlet**, disque sécurisé avec les données des nouveaux projets, produits et prototypes |
| Box d'Hamlet | Loge de Pégase | Salle sécurisée |
| Carte de voeux | Trombinoscope | Organigramme |
| Enclos des animaux | Atelier technique | Local technique |
| Yourte | Bureau de la direction | Bureau de la direction |
| Plaine de jeux | Foyer étudiant | Espace détente |
| Forêt-jardin | La bibliothèque | Les archives |
| Serre | Bureau d'Aude | Bureau d'Aude |
| Solarium | Hall central | Hall central |
| Zone pique-nique | La cafétéria | La cafétéria |
| Canopée | Le coin tranquille | Le coin tranquille |
| Labyrinthe de maïs | Dédale de couloirs | Dédale de couloirs |
| Vestiaire et casiers | Vestiaire et casiers | Vestiaire et casiers |
| Cuisine et réserve | Cuisine de la cafétéria et réserve | Cuisine du personnel et réserve |
| Ruf, le chien de Mika | Ruf, le chien de Mika | Ruf, le chien de Mika |
| Jack Lay, concierge, ex-jockey (1978) | Concierge, ex-champion de pétanque inter-universités (1978) | Concierge, ex-pilote de rallye (1978) |
| Mika Nard, soigneur | Responsable de la maintenance | Responsable de la maintenance et de l'informatique |
| Julian Immator, animation | Responsable de la vie étudiante | Responsable des ressources humaines |
| Josette Fruisec, directrice (coupable) | Directrice du campus | Directrice générale |
| Gérard Manswaf, barman (pièce de théâtre) | Barman (comédie musicale refusée par le théâtre) | Barista (start-up refusée par l'incubateur) |
| Aude Hergine, maraîchère | Bibliothécaire | Responsable des archives et de la documentation |

Les six noms de personnages sont conservés dans les deux versions (faciles à renommer dans le JSON si besoin).

Mobile des aveux de Josette : campus = « un cheval blanc pour enlever l'amour de ma vie » (Pégase est un cheval ailé blanc) ; entreprise = Mika annonce son départ chez un concurrent, Josette veut faire échouer la présentation aux investisseurs pour le retenir.

## Variante « maison » (maison d'un particulier)

Hamlet est ici **le vieux cheval à bascule grandeur nature de la famille** (c'est ce qui justifie le van de location : il ne passe pas dans une voiture), qui trône dans le salon depuis trois générations et disparaît à quelques heures des retrouvailles familiales. Chaque lieu du jeu correspond à **une pièce différente** d'une maison type (hall d'entrée, salle de bain, cuisine, salon, salle à manger, WC, deux chambres, extérieur avant et arrière, buanderie, réserve, garage). Les QR codes se collent dans ces pièces ; une maison qui n'a pas une de ces pièces la remplace par la plus proche (ex. balcon pour l'extérieur arrière, placard pour la buanderie). Le salon (le coin d'Hamlet et le canapé) et la salle à manger (le buffet et le coin coloriage) portent chacun deux lieux. Tous les personnages sont des membres de la même famille et n'ont que des prénoms.

| Hamlet (ferme) | Maison | Pièce |
|---|---|---|
| Accueil (0) | Le hall d'entrée | Hall d'entrée |
| Box d'Hamlet (1) | Le salon : le coin d'Hamlet | Salon |
| Carte de voeux (2) | Photo de famille | Hall |
| Enclos des animaux (3) | Le garage (établi de Mika) | Garage |
| Yourte (5) | La chambre de Josette | Chambre 1 |
| Plaine de jeux (7) | Le salon : le canapé | Salon |
| Forêt-jardin (8, 79) | Derrière la maison (jardin, terrasse ou balcon, cadenas date) | Extérieur arrière |
| Solarium (11) | La salle de bain (Papi Jack passe la serpillière) | Salle de bain |
| Zone pique-nique (20) | La salle à manger : le buffet (il sert de bar) | Salle à manger |
| Zone de rassemblement (25) | La salle à manger : le coin coloriage | Salle à manger |
| Labyrinthe de maïs (26, 28, 34, 40, 41) | Chemin vers la buanderie : la cabane de coussins des cousins (parcours à quatre pattes) | Passage |
| Vestiaire (42, 43) et casiers (31, 38, 39, 45) | La buanderie et une boîte à souvenirs au nom de chaque membre de la famille | Buanderie |
| Cuisine (52, 53) | La cuisine (fermée à clé) | Cuisine |
| Réserve (54, 55) | Le grand placard (au fond de la cuisine, clavier à couleurs) | Placard de cuisine |
| Serre (71, 83) | La chambre d'Aude | Chambre 2 |
| Canopée (73) | Les toilettes de Papi (« son petit coin tranquille ») | WC |
| Parking (92, 93, 99) | Dans la rue (le van de location) | Extérieur avant |
| Le policier (25, 149, 156) | Le petit neveu déguisé en policier, qui colorie une voiture de police en carton au bout de la table (badge, menottes en plastique, beaucoup de sérieux) | Salle à manger |
| Jack Lay, concierge | Papi Jack, grand-père, ex-champion de pétanque (1978) | |
| Mika Nard, soigneur | Mika, l'oncle bricoleur (et son chien Ruf) | |
| Julian Immator | Le cousin qui organise toutes les fêtes | |
| Josette Fruisec, directrice | Josette, la tante qui dirige la famille (la coupable : elle a fait partir Hamlet en cachette pour le faire restaurer et le dévoiler tout neuf à la fête) | |
| Gérard Manswaf, barman | L'oncle qui tient le bar des fêtes (spectacle refusé par le comité des fêtes) | |
| Aude Hergine, maraîchère | La cousine qui passe sa vie dans les livres | |

Le cheval à bascule permet de garder presque tous les gags de Hamlet : le cheval blanc pour enlever l'amour de sa vie, le cousin jeté à terre en jouant au chevalier, le rêve de match de boxe, le rêve de devenir cheval de carrousel. Les noms des six personnages sont conservés.

Visuels particuliers pour la maison :
- **`img13.png` et `img205.png`** : affiche des décorations (une couleur par type) et post-it de la tournée de Mika. Affiche : rose = « 2 guirlandes pour 3 portes », vert = « 1 lampion pour 5 chaises », jaune = « 1 banderole pour 2 murs », orange = « 1/2 bouquet par fenêtre », bleu = « 1 rouleau par table », violet = « 1 paquet pour 3 enfants ». Post-it : « 3 portes, 15 chaises, 2 murs, 2 fenêtres, 2 tables, 3 enfants ». Résultat : 2, 3, 1, 1, 2, 1 (rose, vert, jaune, orange, bleu, violet).
- **`img35.png` et `img27.png`** : journal d'Aude avec « 04 », « 2019 » et la chasse aux œufs de Pâques dans le jardin, mois effacé ; calendrier des fêtes de famille avec la chasse aux œufs en **avril**.
- **`img18.png`** : Papi Jack jeune, victoire à un tournoi de pétanque, année **1978** lisible.
- **`img91.png`** : devis d'un restaurateur de meubles anciens pour la remise à neuf d'un cheval à bascule (trouvé dans la boîte à souvenirs de Josette).
- **`img43.png`** : buanderie avec 4 boîtes à souvenirs cliquables sur une étagère, aux positions des casiers d'Hamlet (une par personne : Gérard, Jack, Mika, Josette).
- **`img28.png`** : vue du dessus de la cabane de coussins, couvertures et chaises construite par les cousins, avec ses embranchements ; elle mène à la buanderie (trajet nord, est, ouest, est, nord, ouest, ouest).
- **`img81.png`** (plan) et **`img77.png`** (agenda de Josette) : le plan montre 9 pièces en grille 3×3 (ligne 1 : hall d'entrée, salle à manger, salon ; ligne 2 : cuisine, salle de bain, garage ; ligne 3 : chambre de Josette, chambre d'Aude, buanderie), numérotées de 1 (haut gauche) à 9 (bas droite). L'agenda donne l'ordre de la journée de Josette : hall (1), cuisine (4), chambre de Josette (7), chambre d'Aude (8), buanderie (9), garage (6), salle à manger (2), salon (3), soit le schéma 1-4-7-8-9-6-2-3. La salle de bain (5) n'est jamais visitée.
- Les prompts Gemini de toutes les images sont dans `docs/prompts-images-maison.md`.

## Principe : déployable partout

Les lieux et métiers sont volontairement génériques pour qu'on puisse jouer sur n'importe quel campus ou dans n'importe quelle entreprise : accueil, hall central, bureau de la direction, cafétéria et cuisine, local technique, bibliothèque ou archives, vestiaire et casiers, parking, coin tranquille. Pas de jardin, de serre, d'animalerie, de salle serveurs ni de toit-terrasse. Chaque lieu du scénario correspond à un endroit réel du site, avec un QR code collé dessus ; le choix des endroits est libre tant que l'enchaînement reste le même.

## Solutions des cadenas (identiques dans les deux versions)

| Étape | Type | Solution |
|---|---|---|
| 8 | date (mm/jj/aaaa) | `04/04/2019` |
| 54 | couleurs | `F06292, F06292, 0c9411, 0c9411, 0c9411, fafa1e, ff8d0d, 0b30d9, 0b30d9, 7B1FA2` (rose ×2, vert ×3, jaune, orange, bleu ×2, violet) |
| 41 | directionnel | `n, e, o, e, n, o, o` |
| 76 | chiffres | `1978` |
| 82 | schéma | `14789623` |
| 94 | fusibles (4×4, ligne par ligne) | `ON ON OFF OFF / OFF ON ON ON / ON ON OFF OFF / OFF ON OFF OFF` |
| 43, 149 | sélecteurs | positions des casiers (31, 38, 39, 45) et des 6 portraits (150 à 155), inchangées |
| 42, 52, 71, 92 | avec objet | trousseau de clés (12) ou clé du van (90) |

## Visuels à refaire

Les dossiers `campus/img` et `entreprise/img` contiennent pour l'instant **les images de Hamlet** (ferme), pour que les scénarios se lancent. Chaque fichier doit être remplacé par un visuel du nouvel univers, **sous le même nom**. Le tableau en fin de document liste tous les fichiers avec leur étape.

### Visuels qui portent une énigme (contraintes à respecter)

- ** (journal / cahier d'Aude) et  (calendrier)** : le journal montre lisibles le jour « 04 » et l'année « 2019 », le mois étant effacé par des taches ; le calendrier donne le mois.
  - *Campus* : journal de la bibliothécaire : « premier événement : la Semaine de la science » ; calendrier des événements du campus, avec la Semaine de la science en **avril** (un événement par mois, février à juillet).
  - *Entreprise* : cahier de notes : « premier prototype présenté au salon Innov'Expo » ; calendrier des salons professionnels, avec Innov'Expo en **avril** (un salon par mois, février à juillet).
- **`img13.png` (affiche) et `img205.png` (post-it)** : six pastilles de couleur avec un ratio chacune, plus l'ordre de la tournée avec les quantités. Les valeurs doivent rester celles d'Hamlet pour donner la séquence de couleurs :
  - rose : 2 rations pour 3 unités ; vert : 1 ration pour 5 ; jaune : 1 ration pour 2 ; orange : 1/2 ration par unité ; bleu : 1 ration par unité ; violet : 1 ration pour 3.
  - post-it, dans l'ordre : 3 rose, 15 vert, 2 jaune, 2 orange, 2 bleu, 3 violet.
  - *Campus* : équipements du campus : amphithéâtres (rose), ordinateurs (vert), imprimantes (jaune), bornes wifi (orange), vidéoprojecteurs (bleu), salles de TP (violet). Les « rations » deviennent des « lots de matériel de rechange ».
  - *Entreprise* : équipements : salles de réunion (rose), téléphones (vert), imprimantes (jaune), bornes wifi (orange), serveurs ou écrans (bleu), postes de travail (violet).
- **`img35.png` (journal / cahier d'Aude) et `img27.png` (calendrier)** : le journal montre lisibles le jour « 04 » et l'année « 2019 », le mois étant effacé par des taches ; le calendrier donne le mois.
  - *Campus* : journal de la bibliothécaire : « premier événement : la Semaine de la science » ; calendrier des événements du campus, avec la Semaine de la science en **avril** (un événement par mois, février à juillet).
  - *Entreprise* : cahier de notes : « premier prototype présenté au salon Innov'Expo » ; calendrier des salons professionnels, avec Innov'Expo en **avril** (un salon par mois, février à juillet).
- **`img18.png` (polaroïd de Jack)** : l'année **1978** doit être lisible. Campus : victoire à un tournoi de pétanque inter-universités. Entreprise : victoire à un rallye automobile.
- **`img81.png` (plan)** : 9 lieux emblématiques disposés en grille 3×3, reliés par le même réseau de chemins que le plan d'Hamlet : c'est ce tracé qui donne la figure `1-4-7-8-9-6-2-3` du smartphone (étape 82). Les points sont numérotés de 1 (haut gauche) à 9 (bas droite).
- **`img98.png` (mode d'emploi du van)** : grilles 4×4 identiques à Hamlet pour Manuel, Ouvert et Passerelle arrière (renommable « Hayon arrière »). Manuel + Ouvert + arrière donnent le code des fusibles.
- **`img28.png` (labyrinthe, étapes 28, 34, 40, 41)** : vue d'un couloir avec embranchements. Le trajet est nord, est, ouest, est, nord, ouest, ouest.
- **`img43.png` (vestiaire) et `img149.png` (policier)** : les zones cliquables sont à des positions fixes en pixels (4 casiers à gauche et à droite du vestiaire ; 6 portraits en 2 rangées de 3 pour le policier). Garder la même composition. Les six portraits sont ceux des suspects : Aude, Josette, Julian, Gérard, Jack, Mika.

### Personnages et lieux

Les images de personnages (`img4`, `img6`, `img6B`, `img9`, `img9bis`, `img16`, `img58`, `img23`, `img23B`, `img74`, `img80`, `img150` à `img155`) restent des portraits des mêmes six personnages, en tenue du nouveau métier. Les lieux (`img0`, `img1`, `img3`, `img5`, `img7`, `img11`, `img20`, `img25`, `img26`, `img42`, `img52`, `img53`, `img55`, `img71`, `img73`, `img79`, `img83`, `img92`, `img93`, `img99`) sont à redessiner selon le tableau de transposition. `map.png` (carte) et `rules.png` (règles) sont à refaire aussi.

### Tous les fichiers

| Fichier | Étape | Type | Hamlet | Campus | Entreprise | Maison |
|---|---|---|---|---|---|---|
| `img0.png` | 0 | location | Accueil | Accueil | Accueil | Le hall d'entrée |
| `img1.png` | 1 | location | Box d'Hamlet | Loge de Pégase | Salle sécurisée | Le salon : le coin d'Hamlet |
| `img2.png` | 2 | object | Carte de voeux | Trombinoscope | Organigramme | Photo de famille |
| `img3.png` | 3 | location | Enclos des animaux | Atelier technique | Local technique | Le garage |
| `img4.png` | 4 | person | Jack Lay | Jack Lay | Jack Lay | Jack |
| `img5.png` | 5 | location | Yourte | Bureau de la direction | Bureau de la direction | La chambre de Josette |
| `img6.png` | 6 | person | Mika Nard | Mika Nard | Mika Nard | Mika |
| `img7.png` | 7 | location | Plaine de jeux | Le foyer étudiant | Espace détente | Le salon : le canapé |
| `img9.png` | 9 | person | Julian Immator | Julian Immator | Julian Immator | Julian |
| `img10.png` | 10 | object | Un livre | Un livre | Un livre | Un livre |
| `img11.png` | 11 | location | Solarium | Hall central | Hall central | La salle de bain |
| `img12.png` | 12 | object | Trousseau de clés | Trousseau de clés | Trousseau de clés | Trousseau de clés |
| `img13.png` | 13 | object | Affiche | Affiche | Affiche | Affiche des décorations |
| `img14.png` | 14 | object | Affiche du spectacle | Affiche du spectacle | Affiche de la soirée pitch | Affiche du spectacle |
| `img15.png` | 15 | object | Ruf le chien | Ruf le chien | Ruf le chien | Ruf le chien |
| `img16.png` | 16 | person | Josette Fruisec | Josette Fruisec | Josette Fruisec | Josette |
| `img17.png` | 17 | object | Une caisse de chips | Une caisse de chips | Une caisse de chips | Une caisse de chips |
| `img18.png` | 18 | object | Polaroïd de Jack | Polaroïd de Jack | Polaroïd de Jack | Polaroïd de Jack |
| `img19.png` | 19 | object | Une collection de livres | Une collection de livres | Une collection de livres | Une collection de livres |
| `img20.png` | 20 | location | Zone Pique-Nique | La cafétéria | La cafétéria | La salle à manger : le buffet |
| `img23B.png` | 21 | person | Gérard Manswaf | Gérard Manswaf | Gérard Manswaf | Gérard |
| `img23.png` | 23 | person | Gérard Manswaf | Gérard Manswaf | Gérard Manswaf | Gérard |
| `img23B.png` | 24 | person | Gérard Manswaf | Gérard Manswaf | Gérard Manswaf | Gérard |
| `img25.png` | 25 | location | Zone de rassemblement | Point de rassemblement | Point de rassemblement | La salle à manger : le coin coloriage |
| `img26.png` | 26 | location | Chemin vers le vestiaire | Chemin vers le vestiaire | Chemin vers le vestiaire | Chemin vers la buanderie |
| `img27.png` | 27 | object | Un calendrier de plantations | Un calendrier des événements | Un calendrier des salons | Un calendrier des fêtes de famille |
| `img28.png` | 28 | location | Labyrinthe-1 | Labyrinthe-1 | Labyrinthe-1 | Cabane-1 |
| `img31.png` | 31 | location | Casier de Gérard | Casier de Gérard | Casier de Gérard | Boîte à souvenirs de Gérard |
| `img34.png` | 34 | location | Labyrinthe-2 | Labyrinthe-2 | Labyrinthe-2 | Cabane-2 |
| `img35.png` | 35 | object | Le journal d'Aude | Le journal d'Aude | Le cahier d'Aude | Le journal d'Aude |
| `img38.png` | 38 | location | Casier de Jack | Casier de Jack | Casier de Jack | Boîte à souvenirs de Jack |
| `img39.png` | 39 | location | Casier de Mika | Casier de Mika | Casier de Mika | Boîte à souvenirs de Mika |
| `img28.png` | 40 | location | Labyrinthe-3 | Labyrinthe-3 | Labyrinthe-3 | Cabane-3 |
| `img28.png` | 41 | location | Chemin vers Le vestiaire | Chemin vers Le vestiaire | Chemin vers Le vestiaire | Chemin vers la buanderie |
| `img42.png` | 42 | location | Le vestiaire | Le vestiaire | Le vestiaire | La buanderie |
| `img43.png` | 43 | location | Le vestiaire | Le vestiaire | Le vestiaire | La buanderie |
| `img44.png` | 44 | object | Nourriture pour animaux | Caisse de matériel | Caisse de matériel | Caisse de décorations |
| `img45.png` | 45 | location | Casier de Josette | Casier de Josette | Casier de Josette | Boîte à souvenirs de Josette |
| `img6B.png` | 47 | person | Mika Nard | Mika Nard | Mika Nard | Mika |
| `img48.png` | 48 | object | Un badge | Un badge | Un badge | Un bracelet de festival |
| `img52.png` | 52 | location | Cuisine | Cuisine | Cuisine | La cuisine |
| `img53.png` | 53 | location | Dans la cuisine | Dans la cuisine | Dans la cuisine | Dans la cuisine |
| `img43.png` | 54 | location | Réserve | Réserve | Réserve | Le grand placard |
| `img55.png` | 55 | location | Réserve | Réserve | Réserve | Le grand placard |
| `img9bis.png` | 56 | person | Julian Immator | Julian Immator | Julian Immator | Julian |
| `img16.png` | 57 | person | Josette Fruisec | Josette Fruisec | Josette Fruisec | Josette |
| `img58.png` | 58 | person | Josette Fruisec | Josette Fruisec | Josette Fruisec | Josette |
| `img16.png` | 59 | person | Josette Fruisec | Josette Fruisec | Josette Fruisec | Josette |
| `img205.png` | 205 | object | Un post-it | Un post-it | Un post-it | Un post-it |
| `img71.png` | 71 | location | Serre | Bureau d'Aude | Bureau d'Aude | La chambre d'Aude |
| `img72.png` | 72 | object | Facture de location | Facture de location | Facture de location | Facture de location |
| `img73.png` | 73 | location | Canopée | Le coin tranquille | Le coin tranquille | Les toilettes de Papi |
| `img74.png` | 74 | person | Jack Lay | Jack Lay | Jack Lay | Jack |
| `img74.png` | 75 | person | Jack Lay | Jack Lay | Jack Lay | Jack |
| `img76.png` | 76 | object | Le journal de Jack | Le journal de Jack | Le carnet de Jack | Le carnet de Papi |
| `img77.png` | 77 | object | L'agenda de Josette | L'agenda de Josette | L'agenda de Josette | L'agenda de Josette |
| `img79.png` | 79 | location | La forêt-jardin | La bibliothèque | Les archives | Derrière la maison |
| `img80.png` | 80 | person | Aude Hergine | Aude Hergine | Aude Hergine | Aude |
| `img81.png` | 81 | object | Plan de la propriété | Plan du campus | Plan des locaux | Plan de la maison |
| `img83.png` | 83 | location | La serre | Le bureau d'Aude | Le bureau d'Aude | La chambre d'Aude |
| `img84.png` | 84 | object | Un smartphone | Un smartphone | Un smartphone | Un smartphone |
| `img90.png` | 90 | object | Une clé | Une clé | Une clé | Une clé |
| `img91.png` | 91 | object | Une photo de Mika | Une photo de Mika | Une photo de Mika | Le devis du restaurateur |
| `img92.png` | 92 | location | Parking | Parking | Parking | Dans la rue |
| `img93.png` | 93 | location | Parking | Parking | Parking | Dans la rue |
| `img97.png` | 97 | object | Des empreintes | Des empreintes | Des empreintes | Des empreintes |
| `img98.png` | 98 | object | Mode d'emploi du van | Mode d'emploi du van | Mode d'emploi du van | Mode d'emploi du van |
| `img99.png` | 99 | location | Parking | Parking | Parking | Dans la rue |
| `img6B.png` | 144 | person | Mika Nard | Mika Nard | Mika Nard | Mika |
| `img149.png` | 149 | person | Le policier | Le policier | Le policier | Le petit neveu policier |
| `img150.png` | 150 | person | Accuser Aude ! | Accuser Aude ! | Accuser Aude ! | Accuser Aude ! |
| `img151.png` | 151 | person | Accuser Josette ! | Accuser Josette ! | Accuser Josette ! | Accuser Josette ! |
| `img152.png` | 152 | person | Accuser Julian ! | Accuser Julian ! | Accuser Julian ! | Accuser Julian ! |
| `img153.png` | 153 | person | Accuser Gérard ! | Accuser Gérard ! | Accuser Gérard ! | Accuser Gérard ! |
| `img154.png` | 154 | person | Accuser Jack ! | Accuser Jack ! | Accuser Jack ! | Accuser Jack ! |
| `img155.png` | 155 | person | Accuser Mika ! | Accuser Mika ! | Accuser Mika ! | Accuser Mika ! |
| `img156.png` | 156 | location | Le policier | Le policier | Le policier | Le petit neveu policier |
