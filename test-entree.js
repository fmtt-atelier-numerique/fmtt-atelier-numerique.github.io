/* ═══════════════════════════════════════════════════════════════
   Test d'entrée — commun à toutes les pages de jeux (décision de Denis, 2026-12-09)
   Avant de jouer (et de gagner des points), l'élève répond à 5 questions maximum
   de niveau 1-2 sur le TP. Dès 3 bonnes réponses, le test est réussi et il passe au jeu
   sans répondre aux suivantes (demande de Denis, 14/12). Dès 3 erreurs, le test s'arrête aussi : il revoit
   la fiche Rattraper s'il veut, puis reçoit de NOUVELLES questions.

   Utilisation dans une page de jeux :
     TestEntree.avant(() => JEUX[i].start(), {
       tp: '1.2', fiche: 'rattraper-tp1-2.html', main: document.getElementById('main'),
       banque: [ {q, o: [bonne, fausse, fausse, fausse], e}, () => ({...}), ... ],
       prof: () => maClasse === PROF.id     // en plus du mode prof commun (ModeProf) : bouton rouge « Passer »
     });
   ► Dans la banque, la BONNE réponse est la première de « o » (le test mélange), sauf si « a » donne sa place.
     Une fonction = question fabriquée au hasard (nombres, objets…) : impossible à apprendre par cœur.
   ► Prévoir au moins 15 éléments : 2 essais ratés de suite reçoivent 10 questions différentes.
   ► Image en haut du test (demande de Denis, 10/12) : img/tests/tpX-Y.jpg (16:9, 1280 px de large environ),
     Depuis le 11/12 : VRAIES PHOTOS libres de droit (choix de Denis), sans crédit visible sur le site :
     1.1 Pixabay 211994 (12019) · 1.2 Pixabay 6257405 (MarkusSteinacher) · 1.3 Pixabay 864983 (picjumbo_com)
     1.6 Pixabay 2820951 (falconp4) · 2.3 Unsplash ngLt4Y1vI_Q (Devin Berko) · 2.4 Unsplash hr849SrBjTg (Phil Hearing) · 2.5 Pixabay 4607203
     puis ajouter le TP à IMAGES ci-dessous. Sans image, le test s'affiche comme avant.
   ► La page doit avoir les classes habituelles : .card .step-title .q-text .options .opt
     .feedback .btn-row .btn .btn-accent .btn-ghost .jude.
   ═══════════════════════════════════════════════════════════════ */
const TestEntree = (function () {
  const NB = 5, MAX_ERREURS = 2, BUT = NB - MAX_ERREURS;   // BUT = bonnes réponses qui suffisent (3)
  /* Quand le test revient-il ? 'page' = à chaque ouverture de la page (pas pour un « Rejouer ») */
  const MODE = 'page';
  /* TP qui ont une image dans img/tests/ (tp1-1.jpg…) */
  const IMAGES = new Set(['1.1', '1.2', '1.3', '1.6', '2.3', '2.4', '2.5']);
  const reussis = {};          // TP réussis depuis l'ouverture de la page
  const vues = {};             // questions déjà posées (par TP), pour donner de nouvelles questions
  let T = null;
  const css = document.createElement('style');
  css.textContent = `.te-haut { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
    .te-passer { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; color: #fff; background: #c62828; border: 0;
      border-radius: 999px; padding: 10px 18px; min-height: 44px; cursor: pointer; }
    .te-passer:hover, .te-passer:focus-visible { background: #a31f1f; }
    /* Questions à droite de l'image du TP (iPad couché) */
    .te-2col { display: flex; gap: 22px; align-items: flex-start; }
    .te-image { display: block; width: 50%; max-width: 580px; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 16px;
      background: #f0eae6; flex-shrink: 0; position: sticky; top: 12px; }
    .te-droite { flex: 1; }
    .te-droite .q-text { margin-top: 4px; }
    .te-droite .options { margin-top: 8px; }
    /* Plus grand sur iPad couché (Denis 14/12 : le bas de l'écran restait vide) */
    @media (min-width: 761px) {
      .te-image { width: 50%; max-width: none; aspect-ratio: 4 / 3; }
      .te-droite .q-text { font-size: 22px; line-height: 1.3; }
      .te-droite .options { gap: 10px; }
      .te-droite .opt { min-height: 62px; font-size: 18px; padding: 14px 18px; }
      .te-droite .q-count { font-size: 15px; }
    }
    @media (max-width: 760px) { .te-2col { flex-direction: column; } .te-image { width: 100%; max-width: none; position: static; } }
    /* Fenêtre avant le test */
    .te-voile { position: fixed; inset: 0; z-index: 1000; background: rgba(43,33,26,.55); display: flex; align-items: center;
      justify-content: center; padding: 20px; animation: te-fondu .25s ease; }
    .te-pop { background: #f8f4f2; border-radius: 0 28px 28px 28px; max-width: 620px; width: 100%; padding: 26px 28px 24px;
      display: flex; gap: 22px; align-items: center; box-shadow: 0 18px 50px rgba(0,0,0,.3); animation: te-monte .3s ease; }
    .te-pop-photo { width: 150px; height: 150px; flex-shrink: 0; border-radius: 22px; border: 6px solid #cfc1b9;
      background: #f0eae6 center / cover no-repeat; }   /* photo du TP (Denis 14/12 : plus de Jude) */
    .te-pop h2 { font-family: 'Montserrat', sans-serif; font-size: 24px; font-weight: 700; color: #6b4f3b; margin: 0 0 6px; }
    .te-pop p { font-family: 'Andika', 'Open Sans', sans-serif; font-size: 18px; line-height: 1.45; margin: 0 0 18px; color: #000; }
    .te-pastilles { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
    .te-pastilles span { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; background: #fff; border: 2px solid #cfc1b9;
      border-radius: 999px; padding: 5px 12px; color: #6b4f3b; }
    .te-go { font-family: 'Montserrat', sans-serif; font-size: 17px; font-weight: 700; color: #fff; background: #4ea62e; border: 0;
      border-radius: 999px; padding: 12px 26px; min-height: 50px; cursor: pointer; }
    .te-go:focus-visible { outline: 3px solid #6b4f3b; outline-offset: 3px; }
    @media (max-width: 560px) { .te-pop { flex-direction: column; text-align: center; } .te-pastilles { justify-content: center; } }
    @keyframes te-fondu { from { opacity: 0; } } @keyframes te-monte { from { transform: translateY(16px); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .te-voile, .te-pop { animation: none; } }`;
  document.head.appendChild(css);

  const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  function reussi(tp) { return !!reussis[tp]; }

  function tirer(opt) {
    const deja = vues[opt.tp] || (vues[opt.tp] = new Set());
    // Les questions fabriquées (fonctions) changent à chaque fois : elles restent toujours disponibles
    const libre = k => typeof opt.banque[k] === 'function' || !deja.has(k);
    let dispo = opt.banque.map((_, k) => k).filter(libre);
    if (dispo.length < NB) { deja.clear(); dispo = opt.banque.map((_, k) => k); }
    return melange(dispo).slice(0, NB).map(k => {
      deja.add(k);
      const b = opt.banque[k], it = typeof b === 'function' ? b() : b;
      const bonne = typeof it.a === 'number' ? it.a : 0;      // « a » = place de la bonne réponse, sinon la première
      const ordre = melange(it.o.map((_, i) => i));
      return { q: it.q, o: ordre.map(i => it.o[i]), a: ordre.indexOf(bonne), e: it.e };
    });
  }

  function avant(jouer, opt) {
    if (reussi(opt.tp)) return jouer();
    T = { opt, jouer, essai: 0 };
    commencer();   // « Jouer » mène directement au test, puis au jeu (demande de Denis, 9/12 : plus d'écran d'arrivée ni de bannière)
  }

  /* Mode prof (mode-prof.js, ou classe « prof » choisie dans la page) : le test s'affiche comme pour un élève,
     avec en plus un bouton rouge « Passer » qui mène au jeu (demande de Denis, 9/12, 21 h). Jamais pour un élève. */
  function estProf() {
    if (T && T.opt.prof && T.opt.prof()) return true;
    try { return typeof ModeProf !== 'undefined' && ModeProf.actif(); } catch (e) { return false; }
  }
  const boutonPasser = () => estProf()
    ? '<button type="button" class="te-passer" onclick="TestEntree._passer()">Passer le test (prof) ›</button>' : '';

  function commencer() {
    T.essai++;
    T.questions = tirer(T.opt);
    T.i = 0; T.erreurs = 0; T.bonnes = 0;
    if (T.essai === 1) fenetreTest(question); else question();   // fenêtre « Test d'entrée » gardée (Denis 14/12)
  }

  const compte = () => `Bonnes réponses : ${T.bonnes} / ${BUT} pour jouer · Erreurs permises : ${Math.max(0, MAX_ERREURS - T.erreurs)}`;

  function question() {
    const it = T.questions[T.i];
    window.scrollTo({ top: 0 });
    const img = IMAGES.has(T.opt.tp) ? `<img class="te-image" src="img/tests/tp${T.opt.tp.replace('.', '-')}.jpg?v=2" alt="">` : '';
    const contenu = `
        <div class="te-haut"><div class="step-title">Test d'entrée</div>${boutonPasser()}</div>
        <div class="q-count" id="te-compte">${compte()}</div>
        <div class="q-text">${esc(it.q)}</div>
        <div class="options">${it.o.map((t, k) => `<button class="opt" onclick="TestEntree._repondre(${k})">${esc(t)}</button>`).join('')}</div>
        <div class="feedback" id="te-fb"></div>
        <div class="btn-row" id="te-suite" style="display:none;">
          <button class="btn btn-accent" id="te-suite-btn" onclick="TestEntree._suite()">${T.i + 1 < NB ? 'Question suivante ›' : 'Voir mon résultat ›'}</button>
        </div>`;
    // Avec une image : l'image à gauche, la question à droite (demande de Denis, 10/12)
    T.opt.main.innerHTML = `<div class="card">${img ? `<div class="te-2col">${img}<div class="te-droite">${contenu}</div></div>` : contenu}</div>`;
  }

  /* Fenêtre avant le 1er essai : elle annonce le test (demande de Denis, 10/12 ; photo du TP au lieu de Jude depuis le 14/12) */
  function fenetreTest(suite) {
    const v = document.createElement('div');
    v.className = 'te-voile';
    v.innerHTML = `<div class="te-pop" role="dialog" aria-modal="true" aria-labelledby="te-pop-titre">
        ${IMAGES.has(T.opt.tp) ? `<div class="te-pop-photo" style="background-image:url(img/tests/tp${T.opt.tp.replace('.', '-')}.jpg?v=2)"></div>` : ''}
        <div>
          <h2 id="te-pop-titre">Test d'entrée</h2>
          <p>Avant de jouer, tu dois réaliser ce test sur le TP. Dès que tu as <b>${BUT} bonnes réponses</b>, il est réussi : place au jeu ! Tu as droit à <b>${MAX_ERREURS} erreurs</b> maximum.</p>
          <button type="button" class="te-go">Commencer le test ›</button>
        </div>
      </div>`;
    document.body.appendChild(v);
    const bouton = v.querySelector('.te-go');
    bouton.addEventListener('click', () => { v.remove(); suite(); });
    bouton.focus();
  }

  function repondre(k) {
    const it = T.questions[T.i], opts = T.opt.main.querySelectorAll('.opt'), ok = k === it.a;
    opts.forEach(b => b.disabled = true);
    opts[it.a].classList.add('good'); if (!ok) { opts[k].classList.add('bad'); T.erreurs++; } else T.bonnes++;
    const fb = document.getElementById('te-fb');
    fb.className = 'feedback show ' + (ok ? 'ok' : 'ko');
    fb.innerHTML = (ok ? '<strong>Bravo !</strong> ' : '<strong>Pas tout à fait.</strong> ') + esc(it.e || '');
    document.getElementById('te-compte').textContent = compte();   // compteur à jour tout de suite
    const btn = document.getElementById('te-suite-btn');
    if (T.bonnes >= BUT) btn.textContent = 'Test réussi : jouer ›';   // 3 bonnes : on va droit au jeu, sans écran « Test réussi » (Denis 14/12)
    else if (T.erreurs > MAX_ERREURS) btn.textContent = 'Voir mon résultat ›';   // 3 erreurs : fini
    document.getElementById('te-suite').style.display = 'flex';
  }

  function suite() {
    T.i++;
    if (T.i < NB && T.bonnes < BUT && T.erreurs <= MAX_ERREURS) return question();   // dès 3 bonnes : réussi ; dès 3 erreurs : raté (Denis 14/12)
    const bonnes = T.bonnes, posees = T.i;
    window.scrollTo({ top: 0 });
    if (T.erreurs <= MAX_ERREURS) {
      reussis[T.opt.tp] = true;
      if (T.bonnes >= BUT) return jouer();   // réussi : directement au jeu (la fenêtre des règles s'ouvre par-dessus)
      T.opt.main.innerHTML = `
        <div class="card">
          <div class="step-title">Test réussi : ${bonnes} / ${posees}</div>
          <div class="jude"><span>${T.erreurs === 0 ? 'Parfait, sans aucune erreur !' : 'Bien joué, tu as compris l\'essentiel.'} Place au jeu : c'est là que tu gagnes des points pour ta classe.</span></div>
          <div class="btn-row"><button class="btn btn-accent" onclick="TestEntree._jouer()">Jouer ›</button></div>
        </div>`;
    } else {
      T.opt.main.innerHTML = `
        <div class="card">
          <div class="step-title">Pas encore : ${bonnes} / ${posees}</div>
          <div class="jude"><span>Tu as fait ${T.erreurs} erreurs : c'est plus de ${MAX_ERREURS}. ${T.opt.fiche ? 'Relis la fiche du TP, puis réessaie' : 'Relis l\'aide (?) en haut, puis réessaie'} avec de <strong>nouvelles questions</strong>.</span></div>
          <div class="btn-row">
            ${T.opt.fiche ? `<a class="btn btn-ghost" href="${esc(T.opt.fiche)}">Ouvrir la fiche ›</a>` : ''}
            <button class="btn btn-accent" onclick="TestEntree._commencer()">Nouvelles questions ›</button>
            ${boutonPasser()}
          </div>
        </div>`;
    }
  }

  function jouer() { const f = T.jouer; T = null; f(); }
  function passer() { reussis[T.opt.tp] = true; jouer(); }

  return { avant, reussi, MODE, _commencer: commencer, _repondre: repondre, _suite: suite, _jouer: jouer, _passer: passer };
})();
