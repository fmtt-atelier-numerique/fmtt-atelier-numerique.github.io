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

## Projet en cours : modules de dépassement

Petits exercices pour les élèves qui ont terminé une activité en classe.

- **Nom obligatoire (demande de Denis)** : toujours « **Dépassement TP X.Y : Nom du TP** », avec le nom exact du TP dans le manuel (ex. « Dépassement TP 1.6 : Utilisation du pied à coulisse »). Ne jamais utiliser « J'ai fini ! » (ancien nom de travail). Fichier `depassement-tpX-Y.html`.
- Format prévu par défaut : mélange de quiz à choix multiples, exercices d'association / remise en ordre, et un mini-défi pratique ; correction automatique ; deux niveaux de difficulté.
- Accès : depuis l'accueil, une carte par module, regroupé par activité.
- Les thèmes des exercices restent à fournir par Denis (activités de son manuel FMTT).
- Le manuel a déjà une section « Pour aller plus loin » dans chaque TP : les modules de dépassement doivent la **compléter** (révision ludique, auto-corrigée), pas la recopier.
- **Modèle établi (nov. 2026)** : `depassement-tp1-6.html` (pied à coulisse ; `jai-fini-tp1-6.html` n'est plus qu'une redirection vers l'ancienne adresse déjà partagée). Carte sur l'accueil avec l'étiquette violette « Dépassement » + année + chantier. Structure : écran d'accueil avec Jude (👽, pas les illustrations du manuel) → choix niveau 1 « Je m'entraîne » / niveau 2 « Je suis expert » → 4 étapes (Quiz · Légende/association · Remise en ordre · Défi pratique) → score avec étoiles + « Montre ton score à ton professeur ». Bouton `?` = rappel de la notion. Thème clair du site (pas le thème sombre de l'ancien skill fmttn-outils), zones tactiles ≥ 44 px, testé en taille iPad.
- **Quiz (demande de Denis)** : la bonne réponse ne doit jamais se repérer à sa forme. Toutes les propositions ont une longueur proche, la bonne n'est jamais la seule plus longue, et les mauvaises réponses sont crédibles (erreurs que font vraiment les élèves). Vérifier les longueurs avant de publier.
- Ne jamais copier de texte, d'images ou de corrigés du manuel dans le site (dépôt public, ouvrage protégé par le droit d'auteur) : s'en inspirer et réécrire.
- Cette année (2026-2027), Denis donne aussi les TP du chantier 1 en 2e : les cartes du TP 1.6 ont `data-tags="1sec 2sec"`.

## Mini-jeux et classement des classes (demande de Denis, nov. 2026)

- **Chaque module de dépassement = 4 mini-jeux** dans la seule page `depassement-tpX-Y.html` (« Dépassement TP X.Y : Nom du TP ») : **1 classique** (📝 Le parcours : quiz, légende, ordre, lecture, 2 niveaux) + **3 originaux**, jeux courts (1-2 min) à points pour éviter l'ennui. Une seule carte sur l'accueil (étiquettes « Dépassement » + « 🏆 4 mini-jeux »).
- Modèle : `depassement-tp1-6.html` — 📝 Le parcours, 🎯 Le bon réglage (faire glisser le vernier sur une valeur demandée, bonus rapidité), ⏱️ Lecture express (60 s, QCM, multiplicateur ×1 à ×5), 🚀 Mission réparation (choisir les bons becs puis lire la mesure). `jeux-tp1-6.html` et `jai-fini-tp1-6.html` ne sont plus que des redirections.
- **Barème au pro rata de la difficulté (demande de Denis)** : chaque jeu a un maximum fixe pour une partie parfaite, selon sa difficulté : ★ = 200 pts, ★★ = 300 pts, ★★★ = 400 pts (objet `BAREME`). TP 1.6 : parcours niveau 1 ★ 200 · Lecture express ★★ 300 (plafonné, même pour un élève très rapide) · Mission réparation ★★ 300 · parcours niveau 2 ★★★ 400 · Le bon réglage ★★★ 400. Les points se gagnent au prorata de la réussite. Sur les cartes de jeu, **seulement les étoiles** (Denis ne veut pas afficher les points) ; le système est expliqué dans un petit « ? » à côté du titre « Classement des classes » (`Classement.boutonAide()`, accueil + page du TP). Un jeu court ne doit jamais rapporter plus qu'un jeu difficile. Vérifier les maxima avec une partie parfaite simulée avant de publier.
- **Classement par classe, pas par élève** : à l'ouverture, l'élève choisit sa classe (1A à 1H, 2A à 2I). Seuls la classe et les points sont envoyés (aucune donnée personnelle). Score d'une classe sur un TP = total des points de toutes ses parties ; **classement général** = somme sur tous les TP de la liste `TP_JEUX` de `classement.js` (ajouter une ligne à chaque nouveau TP). Affichage commun `Classement.bloc()` (accueil + page du TP) : le **classement général s'affiche d'abord**, puis des onglets-pastilles défilants « 🌍 Général · TP 1.6 · TP 1.7… » permettent de passer d'un TP à l'autre (demande de Denis).
- **« Mr Van Damme »** : choix supplémentaire réservé au professeur (id `MVD`), protégé par un code que Denis connaît. Seule son empreinte SHA-256 figure dans le code (dépôt public) ; le script Google vérifie aussi le code. Ne jamais écrire le code en clair dans le dépôt.
- **QR code** : uniquement le bouton QR dans l'en-tête de chaque page de TP (Denis ne veut ni lien « Afficher le QR code » sous les jeux, ni explication ni adresse sous le QR). Dans un jeu, le QR ouvre directement ce jeu (`depassement-tpX-Y.html#reglage`) après le choix de la classe ; sinon il ouvre la page du TP. Bibliothèque `qrcode-generator` chargée depuis jsdelivr.
- Technique : `classement.js` (commun) ; les points vont dans une feuille Google Sheets de Denis via le script `prof/classement-google.gs` (application Web Apps Script, requêtes GET `action=lire|ajouter`, TP au format `TP 1.6`, plafond 3000 pts par partie, 40 parties/min/classe). Si `CLASSEMENT_URL` est vide : **mode essai** (points stockés seulement sur l'appareil).
- Modifier le script Google : Denis colle le nouveau code dans Apps Script puis **Déployer › Gérer les déploiements › ✏️ › Version : Nouvelle version** (garde la même adresse ; un « Nouveau déploiement » changerait l'adresse).
- **Robustesse** (testé nov. 2026 : 40 lectures simultanées OK en ~1,4 s) : l'envoi des points réessaie seul en cas de coupure (3 essais : tout de suite, +2 s, +5 s), jamais en cas de refus du serveur ; ensuite seulement, bouton « Réessayer ». Quand il y aura une dizaine de TP, regrouper le classement général en une seule requête (action `tous` à ajouter au script Google).
- **Cache** : les pages chargent `classement.js?v=N`. À chaque modification de `classement.js`, augmenter `N` dans **toutes** les pages qui l'incluent (sinon les iPad gardent l'ancienne version ~10 min).
- Remise à zéro d'un classement : Denis supprime les lignes du TP dans l'onglet « Parties » de sa feuille.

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
- **Dessins de Jude** (choix de Denis) : ses **mains** du manuel tiennent la tablette des scores (p. 58, `jude-main-gauche.png` / `jude-main-droite.png`) ; **Jude en médaillon rond avec sa tablette** (`jude-rond.png`, découpé dans le manuel p. 8) seulement sur l'accueil, collé à une bande taupe qui porte le texte, comme les consignes de Jude dans le manuel (Jude en entier décalait trop la page). Partout ailleurs, les bulles sont juste signées « — Jude », sans dessin.

## Façon de travailler

- Montrer à Denis un aperçu de chaque nouvelle page **avant** de la pousser sur `main`.
- Messages de commit en français.

## Notion (suivi du site, décidé le 29/11/2026)

Page Notion « 🌐 Site FMTT » (https://app.notion.com/p/42706c6a91f581ebbc3ec7cade6632b1) avec 3 bases :
- **Tâches – Site** (collection://42706c6a-91f5-8107-8d18-000b3019ae68) : Tâche, Statut (À faire / En cours / Fait), Priorité, Catégorie, Niveau, Échéance, Notes. Ajouter une tâche **seulement quand Denis le demande**.
- **Inventaire des outils** (collection://42706c6a-91f5-8117-aedd-000bce8e0745) : Outil, Type, TP, Fichier, Lien, Mini-jeux, Niveau, Statut, Dernière mise à jour, Notes. À tenir à jour **automatiquement** après chaque publication (nouvel outil ou changement notable).
- **Boîte à idées** (collection://42706c6a-91f5-81ac-b31a-000b29d07452) : Idée, Type (Mini-jeu / Module de dépassement / Outil / Classement / récompenses / Amélioration du site), Statut (Idée / Retenue / En développement / En ligne / Abandonnée), Envie, Difficulté (★ à ★★★), Ce que ça entraîne, TP, Niveau, Effort, Source, Devenu (lien vers l'inventaire), Détails. Vue « 🎮 Banque de mini-jeux » : avant d'inventer les mini-jeux d'un nouveau TP, la consulter pour ne pas répéter une mécanique, et y ajouter chaque mini-jeu publié (Statut En ligne + Devenu). Formulaire « ✍️ Ajouter une idée » pour Denis.

Le plan Notion de Denis ne permet pas la requête SQL des bases : lire les fiches une par une (fetch) ou chercher (search).
