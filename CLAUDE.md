# FMTT - Mr. Van Damme — site d'outils pour les élèves

Site pédagogique de Mr. Van Damme (Denis), professeur de FMTT/FMTTN (Fédération Wallonie-Bruxelles, 1re et 2e secondaire).

- **Adresse en ligne :** https://fmtt-atelier-numerique.github.io/. L’ancienne adresse (`MrVanDamme/FMTTN-outils`) n’existe plus : Denis a supprimé ce dépôt le 2027-01-01.
- **Hébergement :** GitHub Pages, branche `main` : tout ce qui est poussé sur `main` est publié en 1-2 minutes.
- **Dépôt :** `fmtt-atelier-numerique/fmtt-atelier-numerique.github.io`. Ne pas renommer le dépôt ni l'organisation sans accord : leur nom est l'adresse donnée aux élèves.
- **Historique :** en nov. 2026, on est reparti de zéro (anciennes pages dans le commit `e30ad9c`). Le site s'appelait « Techlab » ; il s'appelle désormais « FMTT - Mr. Van Damme ».

## Règles absolues (valables dans toutes les conversations)

- **Ne jamais publier (push) sans avoir montré l'aperçu local à Denis et obtenu son accord.** Pour publier, suivre la recette (skill) « publier-site-fmtt ».
- **Un seul push en fin de session (depuis le 2026-12-06).** Quand une modification est finie et vue en aperçu, ne pas la publier : l'ajouter (une ligne) à `notes/a-publier.md`, liste commune à toutes les conversations. Quand Denis dit « publie », on publie **tout** ce qui est dans la liste d'un coup, puis on la vide. À la fin d'une tâche, rappeler en une phrase ce qui attend dans la liste.
- **Ne jamais mentionner le nom de l'école** sur le site. Pas de signature sur l’accueil (depuis le 2026-12-16, choix de Denis : pied de page = logo « L’atelier numérique », liens « Proposer une idée », « FAQ », « Signaler un bug » et « Accès prof », sur une ligne), rien en haut de page.
- **Ne jamais copier de texte, d'image ou de corrigé du manuel** dans le dépôt (public). Seule exception : les dessins de Jude autorisés (voir `notes/design.md`).
- **Ne jamais écrire le code professeur en clair** : seulement son empreinte SHA-256.
- **Aucune donnée personnelle d'élève** n'est envoyée : seulement la classe et les points.
- Messages de commit en français.
- Le dossier `notes/` reste privé : il est exclu de git (`.git/info/exclude`), ne jamais le publier.

## Public et façon de travailler

- Tout le contenu est en **français**, pour des élèves de 12-14 ans : phrases courtes, tutoiement, vocabulaire simple.
- Les élèves utilisent surtout des **iPad** (Safari) : pages pensées pour le tactile d'abord, pas de survol obligatoire, boutons larges.
- Répondre à Denis en français simple : il n'est pas développeur. Réponses courtes et concrètes, livrables prêts à l'emploi. Lui dire honnêtement ce qui n'a pas pu être vérifié.
- Faire tester Denis avant de publier et faire évoluer les jeux selon ses retours. Il teste souvent en sélectionnant un élément de la page.
- **Aperçu local :** petit serveur PowerShell sur http://localhost:8080 : `notes/outils/serve.ps1 -Root "<dossier du dépôt>"` (sans `-Root`, il renvoie des pages vides). **Depuis le 2026-12-06 (soir, choix de Denis) : plus d'émulateur iPad.** Montrer la page elle-même (`http://localhost:8080/PAGE`, jamais une copie `file://`) dans le **panneau Navigateur de l'app Claude** (onglet Code, à droite), dans une simple fenêtre aux proportions de l'iPad paysage : `preview_start` avec l'adresse (ou `navigate` si le panneau est déjà ouvert), puis `resize_window` 1180 × 732, puis afficher le panneau. L'ouvrir **dès qu'on commence à coder** et le laisser ouvert ; il ne se recharge pas tout seul : le recharger après chaque modification. Limite de l'app : la taille 1180 × 732 n'est gardée que pendant que Claude travaille ; à la fin de sa réponse, le panneau reprend sa taille normale (Denis peut choisir « 1024 × 768 » dans le menu Viewport du panneau, proche d'un iPad couché). Pour un vrai contrôle de mise en page, Claude vérifie lui-même à 1180 × 732 avant de répondre. Le soir (écran « L'atelier est fermé »), Denis clique lui-même sur « Accès prof » et tape son code. **Les élèves ont des iPad (10e génération)** : écran 1180 × 820, mais la barre d'état + la barre Safari prennent 88 px → **la page a 1180 × 732** (mesuré sur une capture de Denis le 2026-12-06). L'ancien émulateur (`notes/outils/ipad.html`) reste disponible si Denis le redemande. Pour mes propres vérifications, captures Chrome sans fenêtre (`--headless`). Les scripts qui fabriquent certaines pages sont aussi dans `notes/outils/`.
- **Règles des jeux et bouton « ? » (depuis le 2026-12-14, pour tous les TP en place et futurs) :** plus de page d'explication ni de synthèse du cours. Après le test d'entrée, une fenêtre « Les règles » (`regles.js`, au style du tutoriel, étapes Suivant/Précédent, ✕ pour fermer) s'ouvre par-dessus le jeu (en pause) ; le bouton « ? » la rouvre. Règles courtes et simples, sans Jude, **sans rappel de matière** (la matière est dans les fiches Rattraper) ; la dernière étape garde le lien « Ouvrir la fiche › » vers `rattraper-tpX-Y.html`. Sur la fiche, le bouton du haut devient « ‹ Retour au jeu » quand on arrive d'un jeu (petit script en bas de chaque fiche Rattraper, à copier dans les nouvelles fiches).
- **Crédits des jeux (depuis le 2027-01-01) :** jamais dans un jeu. Ils sont tous dans la FAQ de l'accueil (bouton « Voir les crédits des jeux », modèle `credits-modele` dans `index.html`). Nouveau jeu = y ajouter ses crédits.
- Le gérant informatique de l'école doit autoriser l'adresse du site dans le filtre : Denis s'en occupe lui-même.
- **Style du site = direction artistique « Manora »** :
  - papier `#f8f4f2`, brun `#6b4f3b`, taupe `#cfc1b9`, vert `#4ea62e` ;
  - polices Montserrat, Open Sans et Andika ;
  - pas d'emojis ni de violet.
  - Le détail est dans `notes/design.md`. Le skill fmttn-outils (thème violet) est périmé pour ce site.

## Une conversation par sujet, une fiche par sujet

Denis travaille dans une conversation par sujet. **Au début d'une conversation, lire la fiche de son sujet.** Quand une décision est prise, **mettre la fiche à jour** : Denis ne veut pas devoir se répéter. Une décision qui concerne tout le site va dans ce fichier-ci.

Depuis le 2026-12-06, chaque sujet a son **skill** (dans `~/.claude/skills/`) : Denis ouvre une nouvelle conversation en tapant la commande du tableau, et le skill charge seulement la bonne fiche. Conversations courtes : une tâche finie = une nouvelle conversation.

| Conversation | Commande | Fiche à lire | Contenu |
|---|---|---|---|
| Base de données et classement | `/fmtt-base-de-donnees` | `notes/base-de-donnees.md` | Scores, classement, compte prof, protection des données |
| Design du site | `/fmtt-design` | `notes/design.md` | DA Manora, accueil, icônes, image de partage |
| Boîte à idées | `/fmtt-idees` | `notes/boite-a-idees.md` | Uniquement les idées de jeux de Denis : juger si elles sont pertinentes avant « Jeux en construction » ; les idées des élèves sont dans l'onglet « Idées » de la feuille Google, à lire quand Denis le demande |
| Jeux en construction | `/fmtt-jeux-construction` | `notes/jeux-en-construction.md` + `notes/regles-des-jeux.md` | Jeux pas encore en ligne (ex. L'atelier de Jude) |
| Jeux en place | `/fmtt-jeux-en-place` | `notes/jeux-en-place.md` + `notes/regles-des-jeux.md` | Liste des jeux publiés, modifications, journal |
| Débogage | `/fmtt-debogage` | `notes/debogage.md` | Méthode, pièges connus, journal des bugs ; les signalements des élèves sont dans l'onglet « Signalements » de la feuille Google, à lire quand Denis le demande |
| Contenu pédagogique | `/fmtt-contenu-pedagogique` | `notes/contenu-pedagogique.md` | Manuel Manora, S2, référentiel, cartes de vocabulaire |
| Architecture du site | `/fmtt-architecture` | `notes/architecture.md` | Organisation des dossiers et fichiers du site |

Si une demande ne correspond pas au sujet de la conversation, le dire à Denis et proposer la bonne conversation.
