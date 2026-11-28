# FMTT - Mr. Van Damme — site d'outils pour les élèves

Site pédagogique de Mr. Van Damme (Denis), professeur de FMTT/FMTTN à l'Athénée Royal de Nivelles (Fédération Wallonie-Bruxelles, 1re et 2e secondaire).

- **Adresse en ligne :** https://mrvandamme.github.io/FMTTN-outils/
- **Hébergement :** GitHub Pages, branche `main` (tout ce qui est poussé sur `main` est publié en 1-2 minutes).
- **Dépôt :** `MrVanDamme/FMTTN-outils`. Ne pas renommer le dépôt sans accord : son nom fait partie de l'adresse donnée aux élèves.

## Langue et public

- Tout le contenu est en **français**, élèves de 12-14 ans : phrases courtes, tutoiement, vocabulaire simple.
- Les élèves utilisent surtout des **iPad** (Safari) : pages pensées tactile d'abord, pas de survol obligatoire, boutons larges.
- Denis communique en français, aime les réponses courtes et les livrables prêts à l'emploi.

## Historique

- Nov. 2026 : on est reparti de zéro. Les anciennes pages (Apprentissage automatique, Tinkercad, Bureau virtuel, Défi aléatoire, Rosas de compétences) ont été supprimées ; elles restent dans l'historique git si besoin (commit `e30ad9c`).
- Le site a été renommé « FMTT - Mr. Van Damme » (ancien nom : Techlab).

## Projet en cours : exercices « J'ai fini ! »

Petits exercices pour les élèves qui ont terminé une activité en classe.

- Format prévu par défaut : mélange de quiz à choix multiples, exercices d'association / remise en ordre, et un mini-défi pratique ; correction automatique ; deux niveaux de difficulté.
- Accès prévu : depuis l'accueil (bouton ou cartes « J'ai fini ! »), regroupé par activité.
- Les thèmes des exercices restent à fournir par Denis (activités de son manuel FMTT).

## Structure et style

- Chaque outil = **un fichier HTML autonome** à la racine (HTML + CSS + JS dans le même fichier, pas de build, pas de framework).
- L'accueil `index.html` liste les outils sous forme de cartes `.tool-card` dans `.tool-list` (emplacement marqué `<!-- Ajoute tes prochains outils ici -->`). Chaque carte a un `data-tags` (`1sec`, `2sec`, `3sec`…) pour les filtres par année.
- Reprendre le style de l'accueil : polices **Inter** (texte) et **Instrument Serif** (titres), fond `#faf9f7`, texte `#1d1d1f`, accent violet `#5856d6`, coins arrondis 12 px, ombres légères.
- `preview.png` = image d'aperçu Open Graph (partage du lien).

## Façon de travailler

- Montrer à Denis un aperçu de chaque nouvelle page **avant** de la pousser sur `main`.
- Messages de commit en français.
