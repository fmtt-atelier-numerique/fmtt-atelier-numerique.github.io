# FMTT - Mr. Van Damme — site d'outils pour les élèves

Site pédagogique de Mr. Van Damme (Denis), professeur de FMTT/FMTTN (Fédération Wallonie-Bruxelles, 1re et 2e secondaire).

- **Ne jamais mentionner le nom de l'école** sur le site (demande de Denis, nov. 2026). Signature du site : « Cours de FMTT - Mr. Van Damme » en pied de page, rien en haut de page.

- **Adresse en ligne :** https://fmtt-atelier-numerique.github.io/ (depuis le 29/11/2026 ; ancienne adresse https://mrvandamme.github.io/FMTTN-outils/ = simple redirection, dépôt `MrVanDamme/FMTTN-outils`)
- **Hébergement :** GitHub Pages, branche `main` (tout ce qui est poussé sur `main` est publié en 1-2 minutes).
- **Dépôt :** `fmtt-atelier-numerique/fmtt-atelier-numerique.github.io` (organisation GitHub gratuite créée par Denis pour ne plus avoir « mrvandamme » dans l'adresse). Ne pas renommer le dépôt ni l'organisation sans accord : leur nom est l'adresse donnée aux élèves.

## Langue et public

- Tout le contenu est en **français**, élèves de 12-14 ans : phrases courtes, tutoiement, vocabulaire simple.
- Les élèves utilisent surtout des **iPad** (Safari) : pages pensées tactile d'abord, pas de survol obligatoire, boutons larges.
- Denis communique en français, aime les réponses courtes et les livrables prêts à l'emploi.

## Historique

- Nov. 2026 : on est reparti de zéro. Les anciennes pages (Apprentissage automatique, Tinkercad, Bureau virtuel, Défi aléatoire, Rosas de compétences) ont été supprimées ; elles restent dans l'historique git si besoin (commit `e30ad9c`).
- Le site a été renommé « FMTT - Mr. Van Damme » (ancien nom : Techlab).

## Modules de dépassement et mini-jeux — règles de Denis (à respecter pour chaque nouveau TP)

Petits jeux pour les élèves qui ont terminé leur TP en classe. Ils **complètent** la section « Pour aller plus loin » du manuel, sans la recopier.

### Nom et page
- Toujours « **Dépassement TP X.Y : Nom du TP** », avec le nom exact du TP dans le manuel. Jamais « J'ai fini ! ». Fichier `depassement-tpX-Y.html`, une seule page par TP avec tous ses jeux.
- Partir de la page d'un TP existant (choix de la classe, menu des jeux, écran de score, tableau des scores, QR, aide `?`). Modèles : `depassement-tp1-6.html` (4 jeux, plus ancien) et `depassement-tp1-2.html` (3 jeux, nouvelle formule).
- Ajouter le TP sur l'accueil (ligne `a.tp` sous sa bande de chantier, compteur « N activités ») et dans `TP_JEUX` de `classement.js` (+ augmenter `?v=N` partout). Cette année, les TP du chantier 1 sont aussi donnés en 2e : `data-tags="1sec 2sec"`.

### Trois jeux par TP (depuis le TP 1.2)
1. **Un classique ★ (200 pts)** : des questions, comme « Le parcours » du TP 1.6 (quiz, légende/association, calculs ou lecture…).
2. **Un original, plus dur ★★ (300 pts)** : il doit être nettement plus exigeant que le classique (Denis a trouvé la 1re version de l'inspecteur « trop simple »). Mélanger plusieurs tâches (mesurer, compter, calculer une surface…), faire **changer les conditions en cours de partie** (ex. nouvelle échelle à chaque plan), ajouter des intrus.
3. **Un vraiment ludique, plus complexe ★★★ (400 pts)** : un vrai jeu (action, animation, petites catastrophes quand on se trompe), dans l'univers de Jude / Funland.
- Le TP 1.6 garde ses 4 jeux tant que Denis n'a pas demandé de le ramener à 3.
- **Lire les pages du TP dans le manuel avant d'inventer les jeux** et partir de ses situations (ex. TP 1.2 : plan de classe à 1/50 et sa légende, rollercoaster « 1 cm représente 10 m », maison à 1/200). Proposer des idées à Denis avant de construire.
- Consulter la banque de mini-jeux Notion pour ne pas répéter une mécanique ; y ajouter chaque jeu publié.

### Points : cohérents et jamais « farmables » (exigence de Denis pour TOUS les jeux)
- Barème fixe selon la difficulté (`BAREME`) : ★ 200, ★★ 300, ★★★ 400 pour une partie parfaite. Rien ne peut dépasser ce maximum (bonus de rapidité compris : plafonné, et seulement si les réponses sont justes). Sur les cartes : **seulement les étoiles**, jamais les points.
- **Bonne rejouabilité obligatoire** : valeurs, échelles, plans, énoncés et ordre tirés **au hasard à chaque partie et à chaque « Recommencer »**. Une réponse retenue par cœur ne doit pas resservir.
- **Cliquer au hasard ne doit presque rien rapporter** : quand un choix pourrait se deviner (tampon conforme/erreur, etc.), exiger d'abord la mesure ou le calcul, et ne compter le choix que si cette valeur est juste. Un bonus « réussite » (ex. wagon arrivé) dépend aussi de la précision.
- Ce qu'on peut apprendre par cœur (questions de compréhension, symboles) vaut au maximum environ **un tiers** des points ; les calculs et mesures tirés au hasard pèsent le plus.
- Avant de montrer un jeu à Denis : simuler une partie parfaite (= maximum exact), une partie au hasard (≈ 0-15 %), une partie « apprise par cœur », et tirer des centaines de parties pour vérifier qu'elles sont toutes faisables et différentes.

### Contenu et consignes
- Consignes qui commencent par un **verbe d'action en gras** (« **Lis** la mesure », « **Règle** le pilier »), phrases complètes avec leurs **articles** (« La cuisine mesure… », pas « Cuisine mesure… »).
- **Quiz (insistance de Denis)** :
  - la bonne réponse ne doit **jamais être (toujours) la plus longue** ni se repérer à sa forme : longueurs proches, et parfois c'est la plus courte. Vérifier par script avant de montrer (aucune question où la bonne réponse est seule la plus longue) ;
  - **de vrais pièges** qui obligent à réfléchir : erreurs que font vraiment les élèves, confusions proches (légende ↔ échelle, ×2 ↔ ÷2, cm ↔ m, multiplier ↔ diviser, conventions de tracé…). Jamais de réponses absurdes ou rigolotes (« pour décorer le plan ») qui s'éliminent toutes seules ;
  - des questions **fabriquées avec des nombres au hasard** en plus d'une réserve de questions de compréhension.
- **Ne pas trop aider** : pas de flèche ou d'indice qui donne la réponse (ex. l'inspecteur ne montre pas la cote à mesurer). Les élèves doivent penser eux-mêmes aux bonnes pratiques.
- **Plans réalistes (remarques de Denis)** : pas de maison (des extincteurs y seraient bizarres) mais des bâtiments scolaires, une usine, le bâtiment technique de Funland… Chaque pièce a une porte. Les symboles muraux (prises, interrupteurs, extincteurs, gaz, trousse de secours) sont **réellement collés au mur**, l'interrupteur **à côté de la porte** ; les lampes sont au plafond, **au milieu de la pièce** (exception rare : une applique au mur). Rien n'est posé au hasard.
- **Mesures sur un plan : entre les murs** (face intérieure à face intérieure), avec des murs bien visibles ; tolérance de 1 mm sur le plan (latte graduée au mm).
- Corrections détaillées après chaque réponse (le calcul complet, ex. « 3,7 cm × 2 = 7,4 m »).
- **Calculatrice** : les jeux avec de longs calculs (surfaces, conversions en série…) proposent un bouton « Calculatrice » (objet `Calc` : petite fenêtre déplaçable au doigt, virgule, priorité de × et ÷, bouton « Mettre dans ma réponse »). Pas de calculatrice quand le calcul est justement la compétence travaillée (ex. jeu 1 et montagnes russes du TP 1.2).
- Ne jamais copier de texte, d'image ou de corrigé du manuel dans le site (dépôt public, droit d'auteur), sauf les dessins de Jude autorisés par Denis (voir DA).
- **Écran de fin de partie = page « Contrat d'apprentissage » du manuel** (demande de Denis : il ne doit pas ressembler au tableau des scores) : feuille de papier crème au bord irrégulier, plaque de titre « Bilan de partie », Jude en médaillon (`jude-bilan.png`) avec sa bulle à droite, phrase « Je soussigné(e), élève de la 1C, déclare avoir joué à… », valeurs en vert sur des lignes. **Pas de citation ni de signature** (Denis les a fait retirer). Code : `finish()` + styles `.contrat` dans `depassement-tp1-6.html` (les autres pages en sont tirées).
- Vérifier la lisibilité (aucun texte barré par une ligne, ex. « 0 cm » sur l'axe) et tester **au format iPad** (glisser au doigt, boutons larges ≥ 44 px).

### Révisions interchantiers (`revisions.html`, « Les mots de l'atelier »)
- Jeux de vocabulaire façon Quizlet : **Le chrono des paires** ★★ (300 : 3 manches de 6 paires ; 70 pts de précision − 14 par erreur + 30 de vitesse si ≤ 2 erreurs) et **La pluie de mots** ★★★ (400 : 20 mots × 20 pts, 3 vies, de plus en plus vite).
- L'élève **coche les chantiers** à réviser avant de jouer (mémorisé sur la tablette). Banque de cartes : `CARTES_BRUTES` (chantier, famille, mot, définition, image). La « famille » regroupe les mots proches qui servent de **pièges** (braser/souder, danger/risque, matière/matériau…).
- **Définitions validées par Denis** : liées au **référentiel FMTTN** (pas aux mots propres au manuel : pas d'Ardos, de « sucre »…), adaptées à la 1re-2e, sans simplification fausse. Tout **outil** se définit « **Outil permettant de…** », toute **technique** « **Technique permettant de…** ».
- Nouveau chantier vu en classe : ajouter ses cartes et une ligne dans `CHANTIERS` (faire valider la liste de mots par Denis d'abord).
- Classement : rangé sous « TP 0.1 » dans la feuille Google (le script n'accepte que « TP x.y »), affiché « Révisions » (champ `onglet` de `TP_JEUX`). Remise à zéro : supprimer les lignes « TP 0.1 ».
- Page fabriquée par `assembler-revisions.ps1` (à partir de la page du TP 1.2) ; ne pas la modifier à la main.

### Mode test
- Tant que Denis teste, la page a `MODE_TEST = true` : un bandeau « Version de test » s'affiche et **aucun point n'est envoyé**. Passer `MODE_TEST = false` (et retirer le bandeau) seulement au moment de la publication validée par Denis.

### Classement des classes
- **Par classe, pas par élève** : l'élève choisit sa classe (1A à 1H, 2A à 2I). Seuls la classe et les points sont envoyés (aucune donnée personnelle). Points d'une partie envoyés **une seule fois, à la fin**.
- Score d'une classe sur un TP = total des points de ses parties ; **classement général** = somme sur tous les TP de `TP_JEUX`. Le général s'affiche d'abord, puis des onglets-pastilles « Général · TP 1.2 · TP 1.6… ».
- **« Mr Van Damme »** : choix réservé au professeur (id `MVD`), protégé par un code que Denis connaît. Seule son empreinte SHA-256 figure dans le dépôt (public) ; le script Google vérifie aussi le code. Ne jamais écrire le code en clair. Son stagiaire joue avec ce même compte (Denis n'a pas voulu d'un compte « Mr Reiff »). Changer le code demande de modifier aussi le script Google au même moment (idée reportée : lui faire lire un `profs.json` sur le site).
- **QR code** : uniquement le bouton QR de l'en-tête (ni lien, ni explication, ni adresse sous le QR). Dans un jeu, il ouvre directement ce jeu (`#id`) après le choix de la classe.
- Technique : `classement.js` (commun) ; points dans la feuille Google Sheets de Denis via `prof/classement-google.gs` (Apps Script, GET `action=lire|ajouter`, TP au format `TP 1.2`, plafond 3000 pts par partie, 40 parties/min/classe). Modifier le script : **Déployer › Gérer les déploiements › ✏️ › Nouvelle version** (garde l'adresse).
- Robustesse : envoi réessayé seul en cas de coupure (3 essais), jamais en cas de refus. Quand il y aura une dizaine de TP, regrouper le classement général en une requête (action `tous`).
- **Cache** : `classement.js?v=N` ; augmenter `N` dans **toutes** les pages à chaque modification.
- Remise à zéro : Denis supprime les lignes du TP dans l'onglet « Parties » de sa feuille.
- Points d'équilibre connus : « Lecture express » (TP 1.6) rapporte vite (300 pts en 1 min) ; à rééquilibrer si Denis le demande.

## Contexte pédagogique : manuel « Manora » (FMTT, 1re secondaire)

Sources (sur le PC de Denis, dossier OneDrive « PRO › SITE FMTT », **hors du dépôt, ne jamais les y copier**) : manuel corrigé Manora (208 p.), découpage S1, liens référentiel S1, organisation matériel, outil d'évaluation, grilles d'évaluation, référentiel FMTTN de la FWB (S1 p. 58, S2 p. 67).

- **Manora** (Éditions Roguiman), auteurs A. Alberico, L. Brachotte, D. Van Damme. Fil rouge : **Jude**, un alien à la peau verte, s'écrase sur Terre ; les élèves l'aident à réparer son vaisseau. Il découvre le concours de maquettes du parc **Funland** (M. Smith) : construire une rampe de lancement. Jude parle à l'élève (tutoiement), ton léger et humoristique. Unité de mesure de Jude : l'**Ardos**.
- Chaque TP vaut ~1 h (H1 à H8 par chantier), numéro « chantier.rang » ; TPB = TP bonus.

| Chantier | Champ | TP |
|---|---|---|
| 1. L'Atterrissage | Matières et matériaux | 1.1 Situation problématique (conventions) · 1.2 Respect des conventions (plan à l'échelle) · 1.3 Mon premier rapport de manipulation · 1.4 Le vaisseau de Jude (longueurs, surfaces, conversions) · 1.5 Règle bilingue cm/Ardos · 1.6 Pied à coulisse · 1.7 Équerre Aristo · 1.8 Avion en aluminium (synthèse) · TPB1.1 Dessin à l'équerre · TPB1.2 Analyses d'objets (vis, câbles, conducteur/isolant) · TPB1.3 Calculs de surfaces et quantités |
| 2. Réparer la coque | Matières et matériaux | 2.1 Identifier des matériaux (propriétés) · 2.2 Identifier des métaux (clé dichotomique : aluminium, acier, cuivre, étain) · 2.3 Établi et poste de travail · 2.4 EPI et pictogrammes · 2.5 Les outils · 2.6 Façonner & usiner (tracer, cisailler, percer, ébavurer) · 2.7 Assembler (braser, dénuder, visser, riveter) · 2.8 Le carillon (synthèse) · TPB2.1 Règles de sécurité · TPB2.2 Présenter un métal · TPB2.3 Historique des matériaux |
| 3. Décoder le vaisseau | Objets technologiques | 3.1 Circuits électriques (symboles) · 3.2 Le multimètre · 3.3 Lampe de poche · 3.4 Ventilateur · 3.5 Tournevis aimanté (électroaimant) · 3.6 Électroaimant + interrupteur · 3.7 Émetteur/récepteur radio · 3.8 Récepteur d'onde (synthèse) |
| 4. Compte à rebours | Objets techno + contenus communs | 4.1 Changement de capteur (mécanique, optique, thermique, sonore, chimique, temporel) · 4.2 Jeu d'adresse · 4.3 Voiture motorisée · 4.4 Démonter un objet · 4.5 Diagnostic d'un objet · 4.6 L'objet décortiqué (synthèse) |
| 5. Le décollage | Synthèse | 5.1 Maquette finale en groupe (rampe de lancement, /45) + présentation orale |

Fiches outils du manuel : choix d'un outil de mesure, identification d'un métal, EPI, assemblage et usinage, propriétés des métaux, aide à la réparation d'objets électriques, abaques d'aires et de volumes.

Pas encore de manuel S2 fourni : demander à Denis avant de créer des exercices pour la 2e secondaire.

## Structure et style

- Chaque outil = **un fichier HTML autonome** à la racine (HTML + CSS + JS dans le même fichier, pas de build, pas de framework).
- L'accueil `index.html` (« L’atelier numérique ») suit le sommaire du manuel : une bande brune `.chantier` par chantier, puis une ligne `a.tp` par TP qui a des jeux (`data-tags` = `1sec` / `2sec` pour les filtres par année), puis la ligne `.en-ecriture`. Pour un nouveau TP : ajouter sa ligne `a.tp` sous la bonne bande (et mettre à jour le compteur « N activité(s) »). Le site ne concerne que la 1re et la 2e secondaire.
- `partage-atelier-2.jpg` (1200 × 630) = image d'aperçu quand on partage un lien (balise `og:image`). Pour la changer, **donner un nouveau nom de fichier** (les applis de messagerie gardent l'ancienne image en mémoire même avec `?v=N`). Fond brun `#6b4f3b`, médaillon de Jude, « Atelier numérique » en Montserrat grasse blanche.
- Écran d'accueil iPad / téléphone : nom « FMTT » (`apple-mobile-web-app-title`, `manifest.json`), icônes `icone-180.png` / `icone-192.png` / `icone-512.png` (fond brun + médaillon de Jude), `theme-color` brun. Ces balises sont dans `index.html` et `depassement-tp1-6.html` : **les copier dans chaque nouvelle page**.
- `banniere.jpg` (ancienne photo d'atelier de l'accueil) n'est plus utilisée depuis le passage au style Manora.

## Direction artistique « Manora » (adoptée nov. 2026, remplace l'ancien style Inter / violet)

Denis trouvait que le site « faisait IA » : tout le site (accueil, mini-jeux, `classement.js`) reprend désormais la DA du manuel Manora. **Tout nouvel outil doit suivre ces règles** (le skill fmttn-outils, avec son thème sombre violet, est périmé pour ce site).
- Couleurs **mesurées au pixel dans le manuel** (nov. 2026) : papier `#f8f4f2`, texte noir `#000000`, bandes brunes `#6b4f3b`, lignes taupe `#cfc1b9`, encadrés gris `#f0eae6`, vert des réponses du corrigé `#4ea62e`, vert de la peau de Jude `#27a688`, écran de la tablette `#93cfcf`, cadre métal `#86a4ac`.
- Polices du manuel (le PDF est exporté en images, seule Montserrat y est inscrite ; les autres identifiées par comparaison) : **Montserrat grasse (700)** pour les grands titres (choix de Denis parmi les polices du manuel ; écritures manuscrites essayées puis abandonnées : Lily Script One, dont le « r » ressemble à un « s », et Damion), **Montserrat** (bandes de chantier, sommaire), **Open Sans** (texte et consignes), **Andika** (bulles de Jude).
- Bulles de dialogue BD signées « — Jude », consignes qui commencent par un verbe d'action en gras, schémas techniques en traits noirs, pas d'emojis ni de violet.
- Tableau des scores = écran turquoise un peu transparent de la tablette de Jude (reflet + cadre métal cerclé de noir, pas de lignes), tenu par ses mains.
- Accueil titré « L’atelier numérique ». Sous chaque bande de chantier, **seuls les TP qui ont déjà des jeux** apparaissent, suivis d'une ligne en pointillés « D’autres jeux sont en cours d’écriture… » (pas de TP grisés « bientôt »).
- **Dessins de Jude** (choix de Denis) : ses **mains** du manuel tiennent la tablette des scores (p. 58, `jude-main-gauche.png` / `jude-main-droite.png`) ; **Jude en médaillon rond avec sa tablette** (`jude-rond.png`, découpé dans le manuel p. 8) seulement sur l'accueil, collé à une bande taupe qui porte le texte, comme les consignes de Jude dans le manuel (Jude en entier décalait trop la page) ; **Jude avec son sac à dos dans son médaillon gris** (`jude-bilan.png`, détouré en rond dans le contrat d'apprentissage, manuel p. 56) sur l'écran « Bilan de partie ». Partout ailleurs, les bulles sont juste signées « — Jude », sans dessin.

## Façon de travailler

- **Ne jamais publier (push) sans avoir montré l'aperçu local à Denis et obtenu son accord.** Aperçu : petit serveur PowerShell sur http://localhost:8080 (le panneau Navigateur peut ouvrir des copies figées des fichiers : les fermer et utiliser l'adresse localhost).
- Messages de commit en français.
- Si une décision importante est prise, **mettre à jour ce fichier** (Denis ne veut pas devoir se répéter).
- Répondre à Denis en français simple (il n'est pas développeur), avec des réponses courtes et concrètes ; lui dire honnêtement ce qui n'a pas pu être vérifié.
- Faire tester Denis avant de publier ; faire évoluer les jeux selon ses retours (il teste souvent en sélectionnant un élément de la page).
- Le gérant informatique de l'école doit autoriser l'adresse du site dans le filtre : Denis s'en occupe lui-même.

## Notion (suivi du site, décidé le 29/11/2026)

Page Notion « 🌐 Site FMTT » (https://app.notion.com/p/42706c6a91f581ebbc3ec7cade6632b1) avec 3 bases :
- **Tâches – Site** (collection://42706c6a-91f5-8107-8d18-000b3019ae68) : Tâche, Statut (À faire / En cours / Fait), Priorité, Catégorie, Niveau, Échéance, Notes. Ajouter une tâche **seulement quand Denis le demande**.
- **Inventaire des outils** (collection://42706c6a-91f5-8117-aedd-000bce8e0745) : Outil, Type, TP, Fichier, Lien, Mini-jeux, Niveau, Statut, Dernière mise à jour, Notes. À tenir à jour **automatiquement** après chaque publication (nouvel outil ou changement notable).
- **Boîte à idées** (collection://42706c6a-91f5-81ac-b31a-000b29d07452) : Idée, Type (Mini-jeu / Module de dépassement / Outil / Classement / récompenses / Amélioration du site), Statut (Idée / Retenue / En développement / En ligne / Abandonnée), Envie, Difficulté (★ à ★★★), Ce que ça entraîne, TP, Niveau, Effort, Source, Devenu (lien vers l'inventaire), Détails. Vue « 🎮 Banque de mini-jeux » : avant d'inventer les mini-jeux d'un nouveau TP, la consulter pour ne pas répéter une mécanique, et y ajouter chaque mini-jeu publié (Statut En ligne + Devenu). Formulaire « ✍️ Ajouter une idée » pour Denis.

Le plan Notion de Denis ne permet pas la requête SQL des bases : lire les fiches une par une (fetch) ou chercher (search).
