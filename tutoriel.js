/* ═══════════════════════════════════════════════════════════════
   Tutoriel guidé de l'accueil (demande de Denis, 2026-12-11)
   Bouton « Tutoriel » dans la barre du haut (à droite du menu) ou adresse index.html#tutoriel.
   Une bulle + une flèche montrent chaque partie ; la page défile toute seule jusqu'à elle.
   La partie « Dans un jeu » montre une petite maquette de page de jeu (choix de la classe,
   test d'entrée, jeu, aide, points) : rien n'est joué ni envoyé.

   ► Ajouter / modifier une étape : la liste ETAPES ci-dessous.
       cible : sélecteur CSS (ou fonction qui renvoie un élément ou une liste d'éléments).
               Sans cible : la bulle s'affiche au milieu de l'écran.
               Si la cible n'existe pas (ex. plus d'icône livre), l'étape est sautée toute seule.
       haut  : true = on remonte tout en haut (éléments de la barre du haut).
       jeu   : 'classe' | 'test' | 'jeu' | 'fin' = affiche la maquette de jeu dans cet état.
   ═══════════════════════════════════════════════════════════════ */
const Tutoriel = (function () {
  const $ = (s, r = document) => r.querySelector(s);

  /* La ligne de TP qui a les trois boutons (M’auto-évaluer, Jouer, Rattraper), sinon la première */
  function tpComplet() {
    const tps = [...document.querySelectorAll('#atelier article.tp')].filter(visible);
    return tps.find(t => t.querySelector('[data-envie="autoeval"]') && t.querySelector('[data-envie="jeu"]') && t.querySelector('[data-envie="rattraper"]')) || tps[0];
  }
  const dansTp = s => () => { const t = tpComplet(); return t && t.querySelector(s); };

  const ETAPES = [
    { titre: 'Bienvenue dans l’atelier !',
      texte: 'Je te montre toutes les parties de l’application. Touche <b>Suivant</b> pour avancer.' },
    { cible: '.barre nav', haut: true, titre: 'Le menu',
      texte: 'Touche un mot pour aller directement à cette partie de l’application.' },
    { cible: '.barre nav a[href="#trouver"]', haut: true, titre: 'Activités',
      texte: 'Tous les TP de l’année : les jeux, les fiches Rattraper et les auto-évaluations.' },
    { cible: '.barre nav a[href="lexique-illustre.html"]', haut: true, titre: 'Le lexique',
      texte: 'Tous les mots de l’atelier, avec une photo et une définition. Tu peux <b>chercher</b> un mot ou choisir une lettre.' },
    { cible: '.barre nav a[href^="quiz.html"]', haut: true, titre: 'Le quiz en direct',
      texte: 'Ton prof lance un quiz au tableau. Touche <b>Quiz en direct</b> et tape le <b>code à 4 chiffres</b> du tableau. Chaque iPad a ses propres questions. Pas de nom, pas de classement entre vous : chaque bonne réponse fait gagner des points à toute la classe.' },
    { cible: '.barre nav a[href="#scores"]', haut: true, titre: 'Scores',
      texte: 'Le classement des classes. Plus bas, je te le montre en détail.' },
    { cible: '.btn-scan', haut: true, titre: 'Scanner',
      texte: 'Un QR code dans ton manuel ? Touche <b>Scanner</b> et montre-le à la caméra. Il ouvre une page de l’application ou une vidéo du cours.' },
    { cible: '#atelier .bloc-chantier .chantier', titre: 'Les chantiers',
      texte: 'Les TP sont rangés par chantier, dans l’ordre de ton manuel.' },
    { cible: dansTp('.tp-titre'), titre: 'Trouve ton TP',
      texte: 'Une ligne = un TP. Cherche le numéro du TP que tu as fait en classe.' },
    { cible: '#atelier .tp.est-nouveau', titre: 'Nouveau !',
      texte: 'Le cadre vert <b>Nouveau</b> montre le dernier TP ajouté dans l’application.' },
    { cible: dansTp('[data-envie="autoeval"]'), titre: 'M’auto-évaluer',
      texte: 'Ton prof te le demande. Tu vérifies ce que tu as compris.' },
    { cible: () => [...document.querySelectorAll('#atelier [data-envie="manuel"]')].find(visible), titre: 'Manuel',
      texte: 'Il ouvre les pages du manuel pour ce TP.' },
    { cible: dansTp('[data-envie="jeu"]'), titre: 'Jouer',
      texte: 'Tu as fini ton TP ? Joue pour aller plus loin et gagne des points pour ta classe.' },
    { cible: dansTp('[data-envie="rattraper"]'), titre: 'Rattraper',
      texte: 'Tu étais absent ou tu as oublié ? La fiche t’explique le TP, pas à pas.' },
    { cible: () => { const n = [...document.querySelectorAll('#atelier .num')].find(x => x.textContent.trim() === 'Lexique'); return n && n.closest('article'); },
      titre: 'Les jeux du lexique', texte: 'Ici aussi, tu peux jouer ! Touche <b>Jouer</b> : une fenêtre montre les jeux pour retenir les mots du cours (<b>Le chrono des paires</b>, <b>La pluie de mots</b>). Pas de test d’entrée. À côté, <b>Lexique illustré</b> montre tous les mots en photo.' },

    /* ── Dans un jeu (maquette) ── */
    { jeu: 'classe', cible: '#tu-m-classes', titre: 'Dans un jeu : ta classe',
      texte: 'D’abord, touche ta classe. Tes points iront à ta classe. Ton nom n’est jamais enregistré.' },
    { jeu: 'test', cible: '#tu-m-test', titre: 'Le test d’entrée',
      texte: 'Avant de jouer : un petit test sur le TP. Dès <b>3 bonnes réponses</b>, c\'est réussi. Tu as droit à <b>2 erreurs</b>. Raté ? Relis la fiche, puis réessaie avec de nouvelles questions.' },
    { jeu: 'jeu', cible: '#tu-m-jeu', titre: 'Le jeu',
      texte: 'Un jeu par TP : une mission, un défi… Ici, tu règles les piliers des montagnes russes. Chaque partie est différente !' },
    { jeu: 'jeu', cible: '#tu-m-aide', titre: 'Les règles du jeu',
      texte: 'Au début du jeu, une fenêtre t’explique comment jouer. Touche <b>?</b> pour la revoir.' },
    { jeu: 'jeu', cible: ['#tu-m-coupe', '#tu-m-bug'], titre: 'La coupe et l’insecte',
      texte: 'La <b>coupe</b> montre le classement des classes. L’<b>insecte</b> sert à signaler un bug.' },
    { jeu: 'fin', cible: '#tu-m-fin', titre: 'Tes points et les badges',
      texte: 'À gauche, tes points : jusqu’à <b>400</b> par partie. Ils s’ajoutent au total de ta classe. À droite, ta classe : sa place au classement et ses <b>badges</b>. Tes points aident ta classe à gagner le prochain badge !' },

    /* ── Retour à l’accueil ── */
    { cible: '#scores .ecran h2', titre: 'Le tableau des scores',
      texte: 'Ici, les points de toutes les parties s’additionnent. Le tableau repart à zéro à chaque rentrée : toutes les classes ont leur chance. Touche le petit <b>i</b> pour relire l’explication.' },
    { cible: '#classements .cl-badges', titre: 'Les badges des classes',
      texte: 'Les petits écrous sont les <b>badges</b> de chaque classe. Vous les gagnez ensemble : beaucoup de points, beaucoup de parties, jouer chaque semaine, une bonne moyenne, des parties à 400 points… Chaque badge a plusieurs niveaux : sa couleur change à chaque niveau.' },
    { cible: () => document.querySelector('#classements .cl-row.moi') || document.querySelector('#classements .cl-row'), titre: 'Touche ta classe',
      texte: '<b>Touche ta classe</b> dans le tableau pour voir ses badges en détail : le prochain défi et ce qu’il reste à faire. Les badges s’affichent aussi à la fin de chaque jeu.' },
    { cible: '.pied .btn-idee', titre: 'Proposer une idée',
      texte: 'Tu as une idée de jeu ou d’activité ? Touche <b>Proposer une idée</b>, en bas de la page : une fenêtre s’ouvre, écris ton idée et envoie-la à ton prof.' },
    { cible: '.pied .btn-faq', titre: 'FAQ',
      texte: 'Une question sur l’application ? Touche <b>FAQ</b> (foire aux questions), en bas de la page : une fenêtre s’ouvre avec les réponses. Tu y trouves aussi les <b>crédits</b> : qui a fait les images des jeux.' },
    { cible: '.pied .btn-bug', titre: 'Signaler un bug',
      texte: 'Quelque chose ne marche pas ? Explique le problème ici. Tu trouves aussi l’<b>insecte</b> dans chaque jeu.' },
    { titre: 'Tu es prêt !', fin: true,
      texte: 'Tu sais tout. Bon travail à l’atelier ! Tu peux revoir ce tutoriel avec le bouton <b>Tutoriel</b>, en haut.' }
  ];

  function visible(el) { return !!(el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'); }
  function elements(etape) {
    if (!etape.cible) return [];
    let c = typeof etape.cible === 'function' ? etape.cible() : etape.cible;
    if (!Array.isArray(c)) c = [c];
    return c.map(x => typeof x === 'string' ? document.querySelector(x) : x).filter(visible);
  }

  /* ── Styles (couleurs du site : papier, brun, taupe, vert) ── */
  const CSS = `
  .tu-voile { position: fixed; inset: 0; z-index: 9000; background: transparent; touch-action: none; }
  .tu-trou { position: fixed; z-index: 9002; pointer-events: none; border-radius: 16px;
    box-shadow: 0 0 0 300vmax rgba(36,26,19,.62); transition: left .35s ease, top .35s ease, width .35s ease, height .35s ease; }
  .tu-trou::after { content: ''; position: absolute; inset: -4px; border-radius: 19px; border: 3px solid #4ea62e; animation: tu-pulse 1.6s ease-in-out infinite; }
  .tu-trou.vide::after { display: none; }
  @keyframes tu-pulse { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.03); opacity: .55; } }
  .tu-fleche { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 9003; pointer-events: none; overflow: visible; }
  .tu-fleche path.trait { fill: none; stroke: #fff; stroke-width: 4.5; stroke-linecap: round; filter: drop-shadow(0 2px 3px rgba(0,0,0,.35));
    stroke-dasharray: var(--l); stroke-dashoffset: var(--l); animation: tu-trace .45s ease forwards; }
  .tu-fleche path.pointe { fill: #fff; opacity: 0; animation: tu-apparait .2s ease .4s forwards; filter: drop-shadow(0 2px 3px rgba(0,0,0,.35)); }
  @keyframes tu-trace { to { stroke-dashoffset: 0; } }
  @keyframes tu-apparait { to { opacity: 1; } }
  .tu-bulle { position: fixed; z-index: 9004; width: min(400px, calc(100vw - 32px)); background: #f8f4f2; color: #000;
    border-radius: 0 22px 22px 22px; padding: 16px 20px 16px; box-shadow: 0 18px 50px rgba(0,0,0,.35);
    font-family: 'Open Sans', sans-serif; opacity: 0; transform: translateY(6px); transition: opacity .25s ease, transform .25s ease; }
  .tu-bulle.montree { opacity: 1; transform: none; }
  .tu-haut { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
  .tu-compte { font-family: 'Montserrat', sans-serif; font-size: 12px; font-weight: 700; color: #6f625a; white-space: nowrap; }
  .tu-barre { flex: 1; height: 6px; background: #f0eae6; border-radius: 99px; overflow: hidden; }
  .tu-barre i { display: block; height: 100%; background: #4ea62e; border-radius: 99px; transition: width .3s ease; }
  .tu-quitter { font-family: 'Montserrat', sans-serif; font-size: 13px; font-weight: 600; color: #6b4f3b; background: none; border: 0;
    padding: 8px 4px 8px 10px; margin: -8px -6px -8px 0; min-height: 40px; cursor: pointer; }
  .tu-bulle h3 { font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: 20px; color: #6b4f3b; margin: 0 0 4px; line-height: 1.25; }
  .tu-bulle p { font-size: 16.5px; line-height: 1.45; margin: 0; }
  .tu-btns { display: flex; justify-content: flex-end; gap: 10px; margin-top: 14px; }
  .tu-btns button { font-family: 'Montserrat', sans-serif; font-size: 16px; font-weight: 700; border-radius: 99px; padding: 10px 20px;
    min-height: 48px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .tu-prec { color: #6b4f3b; background: transparent; border: 2px solid #6b4f3b; }
  .tu-suiv { color: #fff; background: #4ea62e; border: 2px solid #4ea62e; min-width: 130px; }
  .tu-suiv:active { background: #3f8a24; } .tu-prec:active { background: #f0eae6; }
  .tu-prec[hidden] { display: none; }

  /* Maquette d'une page de jeu */
  .tu-maquette { position: fixed; z-index: 9001; width: min(620px, calc(100vw - 32px)); background: #f8f4f2; border-radius: 18px; overflow: hidden;
    box-shadow: 0 18px 50px rgba(0,0,0,.35); font-family: 'Montserrat', sans-serif; display: none; }
  .tu-maquette.ouverte { display: block; animation: tu-apparait-m .3s ease; }
  @keyframes tu-apparait-m { from { opacity: 0; transform: scale(.97); } }
  .tu-m-tete { display: flex; align-items: center; gap: 10px; background: #4a3628; color: #fff; padding: 9px 10px; }
  .tu-m-rond { width: 38px; height: 38px; border-radius: 12px; background: rgba(255,255,255,.12); display: flex; align-items: center; justify-content: center; font-size: 17px; font-weight: 700; flex-shrink: 0; }
  .tu-m-rond.r { border-radius: 50%; }
  .tu-m-rond svg { width: 19px; height: 19px; }
  .tu-m-titre { flex: 1; min-width: 0; line-height: 1.2; }
  .tu-m-titre small { display: block; font-size: 11px; opacity: .7; }
  .tu-m-titre b { font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
  .tu-m-corps { padding: 16px 18px 18px; min-height: 330px; }
  .tu-m-ex { font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: #a8805f; margin-bottom: 8px; }
  .tu-m-carte { background: #fff; border-radius: 0 16px 16px 16px; padding: 14px; box-shadow: 0 1px 0 #f0eae6; }
  .tu-m-carte h4 { font-size: 16px; margin: 0 0 10px; }
  .tu-m-classes { display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; }
  .tu-m-classes span { background: #f0eae6; border-radius: 10px; text-align: center; font-weight: 700; font-size: 14px; padding: 8px 0; }
  .tu-m-classes span.choisie { background: #6b4f3b; color: #fff; }
  .tu-m-go { margin-top: 12px; background: #4ea62e; color: #fff; text-align: center; font-weight: 700; border-radius: 99px; padding: 10px; font-size: 15px; }
  .tu-m-note { font-family: 'Open Sans', sans-serif; font-size: 12px; color: #6f625a; text-align: center; margin-top: 8px; }
  .tu-m-test { display: flex; gap: 14px; align-items: flex-start; }
  .tu-m-img { display: block; overflow: hidden; border-radius: 12px; background: #f0eae6; } .tu-m-img img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .tu-m-test .tu-m-img { width: 44%; flex: none; }
  .tu-m-test .q { flex: 1; }
  .tu-m-pastilles { display: flex; gap: 6px; margin-bottom: 8px; flex-wrap: wrap; }
  .tu-m-pastilles span { font-size: 11px; font-weight: 700; color: #6b4f3b; border: 2px solid #cfc1b9; border-radius: 99px; padding: 2px 9px; background: #fff; }
  .tu-m-q { font-family: 'Open Sans', sans-serif; font-size: 14px; font-weight: 600; margin-bottom: 8px; }
  .tu-m-opt { font-family: 'Open Sans', sans-serif; font-size: 13px; background: #f8f4f2; border: 2px solid #f0eae6; border-radius: 10px; padding: 6px 10px; margin-bottom: 6px; }
  .tu-m-opt.ok { border-color: #4ea62e; background: #eef7ea; }
  .tu-m-infos { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
  .tu-m-pts { font-size: 13px; font-weight: 700; background: #f0eae6; border-radius: 99px; padding: 5px 12px; }
  .tu-m-temps { flex: 1; height: 8px; background: #f0eae6; border-radius: 99px; margin: 0 12px; overflow: hidden; }
  .tu-m-temps i { display: block; width: 62%; height: 100%; background: #4ea62e; }
  .tu-m-capture { padding: 6px; }
  .tu-m-tuiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .tu-m-tuiles img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 12px; display: block; background: #f0eae6; }
  @media (prefers-reduced-motion: reduce) { .tu-trou, .tu-bulle, .tu-barre i { transition: none; } .tu-trou::after { animation: none; }
    .tu-fleche path.trait { animation: none; stroke-dashoffset: 0; } .tu-fleche path.pointe { animation: none; opacity: 1; } .tu-maquette.ouverte { animation: none; } }
  `;

  const ICONE_COUPE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>';
  const ICONE_BUG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2l1.9 1.9M16 2l-1.9 1.9"/><path d="M9 7.1V6a3 3 0 0 1 6 0v1.1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z"/><path d="M12 20v-9M6 13H2M22 13h-4"/></svg>';

  const CORPS = {
    classe: `<div class="tu-m-ex">Exemple : le jeu du TP 1.1</div>
      <div class="tu-m-carte" id="tu-m-classes"><h4>Choisis ta classe</h4>
        <div class="tu-m-classes"><span>1A</span><span class="choisie">1B</span><span>1C</span><span>1D</span><span>1E</span><span>2A</span><span>2B</span><span>2C</span><span>2D</span><span>2E</span></div>
        <div class="tu-m-go">C’est parti !</div>
        <div class="tu-m-note">Seuls ta classe et tes points sont enregistrés, jamais ton nom.</div></div>`,
    test: `<div class="tu-m-ex">Exemple : le jeu du TP 1.1</div>
      <div class="tu-m-carte" id="tu-m-test"><h4>Test d’entrée</h4><div class="tu-m-test">
        <span class="tu-m-img" data-img="test"></span>
        <div class="q"><div class="tu-m-pastilles"><span>Bonnes réponses : 0 sur 3</span><span>Erreurs permises : 2</span></div>
          <div class="tu-m-q">Sur le plan, 1 cm représente 20 m. Un pilier de 3 cm mesure en vrai…</div>
          <div class="tu-m-opt ok">60 m</div><div class="tu-m-opt">23 m</div><div class="tu-m-opt">6 m</div></div></div></div>`,
    jeu: `<div class="tu-m-ex">Exemple : le jeu du TP 1.1</div>
      <div class="tu-m-carte tu-m-capture" id="tu-m-jeu"><span class="tu-m-img" data-img="jeu"></span></div>`,
    fin: `<div class="tu-m-ex">Exemple : le jeu du TP 1.1</div>
      <div class="tu-m-carte tu-m-capture" id="tu-m-fin"><span class="tu-m-img" data-img="fin"></span></div>`
  };

  /* Capture du jeu : img/tutoriel/jeu-tp1-1.jpg et fin-tp1-1.jpg (vrais écrans du jeu et de la page de fin, 1/1/2027) */
  /* Images du tutoriel (2/1/2027 : sur l'iPad de Denis, un « ? » à la place de l'image).
     Chargées dès le début du tutoriel et gardées en mémoire ; en cas d'échec, on réessaie avec une autre adresse.
     Tant qu'une image n'est pas arrivée, sa place reste beige : jamais de « ? ». */
  const IMAGES = {
    test: { src: 'img/tutoriel/test-tp1-1.jpg?v=1', w: 640, h: 360, alt: '' },
    jeu: { src: 'img/tutoriel/jeu-tp1-1.jpg?v=2', w: 1400, h: 765, alt: 'Le jeu des montagnes russes : on règle la hauteur des piliers sur le plan.' },
    fin: { src: 'img/tutoriel/fin-tp1-1.jpg?v=2', w: 1400, h: 662, alt: 'La page de fin : ton score, la place de ta classe et ses badges.' }
  };
  function charger(nom) {
    const I = IMAGES[nom];
    if (I.prete || I.encours) return;
    I.encours = true; I.essais = (I.essais || 0) + 1;
    const im = new Image(); im.alt = I.alt;
    im.onload = () => { I.encours = false; I.prete = im; poser(); };
    im.onerror = () => { I.encours = false; if (I.essais % 5) setTimeout(() => charger(nom), 700 * (I.essais % 5)); };
    im.src = I.src + (I.essais > 1 ? '&essai=' + Date.now() : '');
  }
  function poser() {
    if (!el) return;
    el.maq.querySelectorAll('.tu-m-img').forEach(c => {
      const I = IMAGES[c.dataset.img];
      c.style.aspectRatio = I.w + ' / ' + I.h;   // la place est gardée avant l'arrivée de l'image
      if (I.prete) { if (!c.firstChild) c.appendChild(I.prete); } else charger(c.dataset.img);
    });
  }
  let el = null, i = 0, liste = [], jeton = 0;

  function construire() {
    if (el) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const voile = document.createElement('div'); voile.className = 'tu-voile';
    const trou = document.createElement('div'); trou.className = 'tu-trou vide';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'tu-fleche'); svg.setAttribute('aria-hidden', 'true');
    const maq = document.createElement('div'); maq.className = 'tu-maquette'; maq.setAttribute('aria-hidden', 'true');
    maq.innerHTML = `<div class="tu-m-tete"><span class="tu-m-rond">←</span><span class="tu-m-titre"><small>Jouer · TP 1.1</small><b>Situation problématique</b></span>
      <span class="tu-m-rond r" id="tu-m-coupe">${ICONE_COUPE}</span><span class="tu-m-rond r" id="tu-m-bug">${ICONE_BUG}</span><span class="tu-m-rond r" id="tu-m-aide">?</span></div>
      <div class="tu-m-corps"></div>`;
    const bulle = document.createElement('div'); bulle.className = 'tu-bulle'; bulle.setAttribute('role', 'dialog'); bulle.setAttribute('aria-live', 'polite');
    bulle.innerHTML = `<div class="tu-haut"><span class="tu-compte"></span><span class="tu-barre"><i></i></span><button class="tu-quitter" type="button">Quitter ✕</button></div>
      <h3></h3><p></p><div class="tu-btns"><button class="tu-prec" type="button">‹ Retour</button><button class="tu-suiv" type="button">Suivant ›</button></div>`;
    [voile, maq, trou, svg, bulle].forEach(x => document.body.appendChild(x));
    el = { voile, trou, svg, maq, bulle };
    bulle.querySelector('.tu-quitter').onclick = arreter;
    bulle.querySelector('.tu-prec').onclick = () => aller(i - 1);
    bulle.querySelector('.tu-suiv').onclick = () => (i >= liste.length - 1 ? arreter(true) : aller(i + 1));
    voile.addEventListener('touchmove', e => e.preventDefault(), { passive: false });   // pas de défilement à la main pendant le tutoriel
    voile.addEventListener('wheel', e => e.preventDefault(), { passive: false });
  }

  function cacher(b) { [el.voile, el.trou, el.svg, el.bulle].forEach(x => { x.style.display = b ? 'none' : ''; }); if (b) el.maq.classList.remove('ouverte'); }

  function demarrer() {
    construire();
    liste = ETAPES;
    Object.keys(IMAGES).forEach(charger);
    cacher(false);
    document.addEventListener('keydown', clavier);
    window.addEventListener('resize', replacer);
    aller(0);
  }
  function arreter(finTerminee) {
    if (!el) return;
    jeton++;
    cacher(true);
    document.removeEventListener('keydown', clavier);
    window.removeEventListener('resize', replacer);
    if (location.hash === '#tutoriel') history.replaceState(null, '', location.pathname + location.search);
    if (finTerminee === true) window.scrollTo({ top: 0, behavior: doux() });
  }
  function clavier(e) {
    if (e.key === 'Escape') arreter();
    else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); el.bulle.querySelector('.tu-suiv').click(); }
    else if (e.key === 'ArrowLeft' && i > 0) aller(i - 1);
  }
  const doux = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

  /* Aller à l'étape n (en sautant celles dont la cible n'existe pas sur la page) */
  function aller(n) {
    const sens = n < i ? -1 : 1;
    while (n > 0 && n < liste.length - 1 && liste[n].cible && !liste[n].jeu && !elements(liste[n]).length) n += sens;
    if (n < 0) n = 0;
    i = n;
    const etape = liste[i], moi = ++jeton;
    const b = el.bulle;
    b.classList.remove('montree');
    el.svg.innerHTML = '';
    b.querySelector('.tu-compte').textContent = (i + 1) + ' / ' + liste.length;
    b.querySelector('.tu-barre i').style.width = ((i + 1) / liste.length * 100) + '%';
    b.querySelector('h3').textContent = etape.titre;
    b.querySelector('p').innerHTML = etape.texte;
    b.querySelector('.tu-prec').hidden = i === 0;
    b.querySelector('.tu-suiv').textContent = i === 0 ? 'Commencer ›' : (i === liste.length - 1 ? 'Terminer' : 'Suivant ›');

    // Maquette de jeu
    if (etape.jeu) {
      const corps = el.maq.querySelector('.tu-m-corps');
      if (corps.dataset.etat !== etape.jeu) { corps.innerHTML = CORPS[etape.jeu]; corps.dataset.etat = etape.jeu; }
      poser();
      el.maq.classList.add('ouverte');
      placerMaquette();
    } else el.maq.classList.remove('ouverte');

    // Défilement automatique jusqu'à la partie montrée
    const cibles = elements(etape);
    if (!etape.jeu && cibles.length) {
      const r = union(cibles);
      let y = window.scrollY;
      if (etape.haut) y = 0;
      else {
        const h = window.innerHeight;
        const visibleDejaBien = r.top > 80 && r.bottom < h * 0.5;
        if (!visibleDejaBien) y = window.scrollY + r.top - Math.max(90, h * 0.22);
      }
      y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
      if (Math.abs(y - window.scrollY) > 2) window.scrollTo({ top: y, behavior: doux() });
    }
    attendreFinDefilement(moi, () => montrer(moi));
  }

  /* Attend que la page arrête de défiler (le trou suit la cible pendant ce temps) */
  function attendreFinDefilement(moi, ensuite) {
    let dernier = -1, calme = 0; const debut = performance.now();
    (function tic() {
      if (moi !== jeton) return;
      placerTrou();
      const y = window.scrollY;
      calme = Math.abs(y - dernier) < 1 ? calme + 1 : 0; dernier = y;
      if (calme >= 6 || performance.now() - debut > 1500) ensuite(); else requestAnimationFrame(tic);
    })();
  }

  function union(els) {
    const rs = els.map(e => e.getBoundingClientRect());
    const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top)), rr = Math.max(...rs.map(r => r.right)), b = Math.max(...rs.map(r => r.bottom));
    return { left: l, top: t, right: rr, bottom: b, width: rr - l, height: b - t };
  }
  function zone() {
    const cibles = elements(liste[i]);
    if (!cibles.length) return null;
    const r = union(cibles), m = 8, vw = window.innerWidth, vh = window.innerHeight;
    const left = Math.max(4, r.left - m), top = Math.max(4, r.top - m);
    const right = Math.min(vw - 4, r.right + m), bottom = Math.min(vh - 4, r.bottom + m);
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }
  function placerTrou() {
    const z = zone(), t = el.trou;
    if (!z) { t.classList.add('vide'); Object.assign(t.style, { left: '50%', top: '50%', width: '0px', height: '0px' }); return null; }
    t.classList.remove('vide');
    Object.assign(t.style, { left: z.left + 'px', top: z.top + 'px', width: z.width + 'px', height: z.height + 'px' });
    return z;
  }
  function placerMaquette() {
    const m = el.maq, vw = window.innerWidth, vh = window.innerHeight;
    const w = m.offsetWidth, h = m.offsetHeight;
    if (vw >= 1000) { m.style.left = Math.max(24, (vw - w - 430) / 2) + 'px'; m.style.top = Math.max(16, (vh - h) / 2) + 'px'; }
    else { m.style.left = (vw - w) / 2 + 'px'; m.style.top = '16px'; }
  }

  /* Place la bulle à côté de la partie montrée, puis dessine la flèche */
  function montrer(moi) {
    if (moi !== jeton) return;
    const b = el.bulle, z = placerTrou();
    const vw = window.innerWidth, vh = window.innerHeight, bw = b.offsetWidth, bh = b.offsetHeight;
    const ESP = 64, BORD = 14;
    let x, y, cote = null;
    if (!z) { x = (vw - bw) / 2; y = (vh - bh) / 2; }
    else {
      const cx = (z.left + z.right) / 2, cy = (z.top + z.bottom) / 2;
      const essais = [
        ['bas', z.bottom + ESP + bh <= vh - BORD, () => [cx - bw / 2 + 40, z.bottom + ESP]],
        ['droite', z.right + ESP + bw <= vw - BORD, () => [z.right + ESP, cy - bh / 2]],
        ['haut', z.top - ESP - bh >= BORD, () => [cx - bw / 2 + 40, z.top - ESP - bh]],
        ['gauche', z.left - ESP - bw >= BORD, () => [z.left - ESP - bw, cy - bh / 2]]
      ];
      if (liste[i].jeu) essais.unshift(essais.splice(1, 1)[0]);       // maquette : la bulle à droite de préférence
      const ok = essais.find(e => e[1]);
      if (ok) { cote = ok[0]; [x, y] = ok[2](); }
      else { x = (vw - bw) / 2; y = vh - bh - BORD; }                // très grande partie : bulle en bas de l'écran, sans flèche
      x = Math.max(BORD, Math.min(x, vw - bw - BORD));
      y = Math.max(BORD, Math.min(y, vh - bh - BORD));
    }
    b.style.left = x + 'px'; b.style.top = y + 'px';
    b.classList.add('montree');
    if (z && cote) fleche(z, { left: x, top: y, right: x + bw, bottom: y + bh }, cote);
    const suiv = b.querySelector('.tu-suiv');
    try { suiv.focus({ preventScroll: true }); } catch (e) {}
  }

  function fleche(z, bu, cote) {
    let x1, y1, x2, y2;
    const lim = (v, a, b) => Math.max(a, Math.min(v, b));
    if (cote === 'bas') { x2 = lim((z.left + z.right) / 2, z.left + 12, z.right - 12); y2 = z.bottom + 8; x1 = lim(x2 + 36, bu.left + 30, bu.right - 30); y1 = bu.top - 6; }
    else if (cote === 'haut') { x2 = lim((z.left + z.right) / 2, z.left + 12, z.right - 12); y2 = z.top - 8; x1 = lim(x2 + 36, bu.left + 30, bu.right - 30); y1 = bu.bottom + 6; }
    else if (cote === 'droite') { x1 = bu.left - 6; y1 = lim((z.top + z.bottom) / 2, bu.top + 24, bu.bottom - 24); x2 = z.right + 8; y2 = lim(y1 - 20, z.top + 10, z.bottom - 10); }
    else { x1 = bu.right + 6; y1 = lim((z.top + z.bottom) / 2, bu.top + 24, bu.bottom - 24); x2 = z.left - 8; y2 = lim(y1 - 20, z.top + 10, z.bottom - 10); }
    // Courbe douce (comme une flèche dessinée à la main)
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
    const cxp = mx - dy / d * d * 0.22, cyp = my + dx / d * d * 0.22;
    // Pointe : direction de la fin de la courbe
    const ang = Math.atan2(y2 - cyp, x2 - cxp), L = 16, A = 0.5;
    const p1 = [x2 - L * Math.cos(ang - A), y2 - L * Math.sin(ang - A)], p2 = [x2 - L * Math.cos(ang + A), y2 - L * Math.sin(ang + A)];
    const longueur = Math.round(d * 1.15 + 20);
    el.svg.innerHTML = `<path class="trait" style="--l:${longueur}" d="M${x1},${y1} Q${cxp},${cyp} ${x2 - 6 * Math.cos(ang)},${y2 - 6 * Math.sin(ang)}"/>
      <path class="pointe" d="M${x2},${y2} L${p1[0]},${p1[1]} L${p2[0]},${p2[1]} Z"/>`;
  }

  function replacer() {
    if (!el || el.voile.style.display === 'none') return;
    if (liste[i].jeu) placerMaquette();
    el.svg.innerHTML = '';
    montrer(jeton);
  }

  /* index.html#tutoriel : le tutoriel démarre tout seul (lien à donner aux élèves) */
  if (location.hash === '#tutoriel') window.addEventListener('load', () => setTimeout(demarrer, 300));

  return { demarrer, arreter };
})();
