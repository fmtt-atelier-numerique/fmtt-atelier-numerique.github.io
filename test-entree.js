/* ═══════════════════════════════════════════════════════════════
   Test d'entrée — commun à toutes les pages de jeux (décision de Denis, 2026-12-09)
   Avant de jouer (et de gagner des points), l'élève répond à 5 questions
   de niveau 1-2 sur le TP. Plus de 2 erreurs : il revoit la fiche Rattraper
   s'il veut, puis reçoit de NOUVELLES questions.

   Utilisation dans une page de jeux :
     TestEntree.avant(() => JEUX[i].start(), {
       tp: '1.2', fiche: 'rattraper-tp1-2.html', main: document.getElementById('main'),
       banque: [ {q, o: [bonne, fausse, fausse, fausse], e}, () => ({...}), ... ],
       prof: () => maClasse === PROF.id     // en plus du mode prof commun (ModeProf) : bouton rouge « Passer »
     });
   ► Dans la banque, la BONNE réponse est la première de « o » (le test mélange), sauf si « a » donne sa place.
     Une fonction = question fabriquée au hasard (nombres, objets…) : impossible à apprendre par cœur.
   ► Prévoir au moins 15 éléments : 2 essais ratés de suite reçoivent 10 questions différentes.
   ► Image en haut du test (demande de Denis, 10/12) : img/tests/tpX-Y.jpg (1200 px de large, scène du TP, style de la planche),
     puis ajouter le TP à IMAGES ci-dessous. Sans image, le test s'affiche comme avant.
   ► La page doit avoir les classes habituelles : .card .step-title .q-text .options .opt
     .feedback .btn-row .btn .btn-accent .btn-ghost .jude.
   ═══════════════════════════════════════════════════════════════ */
const TestEntree = (function () {
  const NB = 5, MAX_ERREURS = 2;
  /* Quand le test revient-il ? 'page' = à chaque ouverture de la page (pas pour un « Rejouer ») */
  const MODE = 'page';
  /* TP qui ont une image dans img/tests/ (tp1-1.jpg…) */
  const IMAGES = new Set(['1.1']);
  const reussis = {};          // TP réussis depuis l'ouverture de la page
  const vues = {};             // questions déjà posées (par TP), pour donner de nouvelles questions
  let T = null;
  const css = document.createElement('style');
  css.textContent = `.te-haut { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
    .te-passer { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; color: #fff; background: #c62828; border: 0;
      border-radius: 999px; padding: 10px 18px; min-height: 44px; cursor: pointer; }
    .te-passer:hover, .te-passer:focus-visible { background: #a31f1f; }
    .te-intro { display: flex; gap: 20px; align-items: stretch; margin-bottom: 10px; }
    .te-image { display: block; width: 50%; max-width: 560px; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 16px;
      background: #f0eae6; flex-shrink: 0; }
    .te-cote { flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 12px; }
    .te-jude { display: flex; align-items: center; margin: 8px 0; }
    .te-rond { width: 64px; height: 64px; flex-shrink: 0; border-radius: 50%; border: 5px solid #cfc1b9;
      background: #fff url(jude-rond.png) center / cover no-repeat; position: relative; z-index: 1; }
    .te-jude p { flex: 1; margin: 0 0 0 -22px; background: #cfc1b9; border-radius: 0 18px 18px 0; padding: 9px 14px 9px 30px;
      font-family: 'Montserrat', sans-serif; font-size: 14px; line-height: 1.4; color: #000; }
    .te-cote .q-count { margin: 0; }
    @media (max-width: 700px) { .te-intro { flex-direction: column; } .te-image { width: 100%; max-width: none; } }`;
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
    T.i = 0; T.erreurs = 0;
    question();
  }

  /* En-tête d'une question. À la 1re question : l'image du TP (si elle existe) à gauche,
     à droite le titre, la consigne de Jude (petit rond + bulle) et le numéro de la question. */
  function entete() {
    const haut = `<div class="te-haut"><div class="step-title">Test d'entrée</div>${boutonPasser()}</div>`;
    const compte = `<div class="q-count">Question ${T.i + 1} / ${NB}</div>`;
    if (T.i !== 0) return haut + compte;
    const jude = `<div class="te-jude"><span class="te-rond" role="img" aria-label="Jude"></span><p>Avant de jouer, montre-moi que tu as compris le TP : <strong>${NB} questions</strong>, <strong>${MAX_ERREURS} erreurs</strong> permises. Les points, c'est dans le jeu !</p></div>`;
    if (!IMAGES.has(T.opt.tp)) return haut + jude + compte;
    return `<div class="te-intro"><img class="te-image" src="img/tests/tp${T.opt.tp.replace('.', '-')}.jpg?v=1" alt=""><div class="te-cote">${haut}${jude}${compte}</div></div>`;
  }

  function question() {
    const it = T.questions[T.i];
    window.scrollTo({ top: 0 });
    T.opt.main.innerHTML = `
      <div class="card">
        ${entete(it)}
        <div class="q-text">${esc(it.q)}</div>
        <div class="options">${it.o.map((t, k) => `<button class="opt" onclick="TestEntree._repondre(${k})">${esc(t)}</button>`).join('')}</div>
        <div class="feedback" id="te-fb"></div>
        <div class="btn-row" id="te-suite" style="display:none;">
          <button class="btn btn-accent" onclick="TestEntree._suite()">${T.i + 1 < NB ? 'Question suivante ›' : 'Voir mon résultat ›'}</button>
        </div>
      </div>`;
  }

  function repondre(k) {
    const it = T.questions[T.i], opts = T.opt.main.querySelectorAll('.opt'), ok = k === it.a;
    opts.forEach(b => b.disabled = true);
    opts[it.a].classList.add('good'); if (!ok) { opts[k].classList.add('bad'); T.erreurs++; }
    const fb = document.getElementById('te-fb');
    fb.className = 'feedback show ' + (ok ? 'ok' : 'ko');
    fb.innerHTML = (ok ? '<strong>Bravo !</strong> ' : '<strong>Pas tout à fait.</strong> ') + esc(it.e || '');
    document.getElementById('te-suite').style.display = 'flex';
  }

  function suite() {
    T.i++;
    if (T.i < NB) return question();
    const bonnes = NB - T.erreurs;
    window.scrollTo({ top: 0 });
    if (T.erreurs <= MAX_ERREURS) {
      reussis[T.opt.tp] = true;
      T.opt.main.innerHTML = `
        <div class="card">
          <div class="step-title">Test réussi : ${bonnes} / ${NB}</div>
          <div class="jude"><span>${bonnes === NB ? 'Parfait, tu as tout compris !' : 'Bien joué, tu as compris l\'essentiel.'} Place au jeu : c'est là que tu gagnes des points pour ta classe.</span></div>
          <div class="btn-row"><button class="btn btn-accent" onclick="TestEntree._jouer()">Jouer ›</button></div>
        </div>`;
    } else {
      T.opt.main.innerHTML = `
        <div class="card">
          <div class="step-title">Pas encore : ${bonnes} / ${NB}</div>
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
