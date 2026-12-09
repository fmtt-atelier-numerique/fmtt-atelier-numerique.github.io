/* ═══════════════════════════════════════════════════════════════
   Test d'entrée — commun à toutes les pages de jeux (décision de Denis, 2026-12-09)
   Avant de jouer (et de gagner des points), l'élève répond à 5 questions
   de niveau 1-2 sur le TP. Plus de 2 erreurs : il revoit la fiche Rattraper
   s'il veut, puis reçoit de NOUVELLES questions.

   Utilisation dans une page de jeux :
     TestEntree.avant(() => JEUX[i].start(), {
       tp: '1.2', fiche: 'rattraper-tp1-2.html', main: document.getElementById('main'),
       banque: [ {q, o: [bonne, fausse, fausse, fausse], e}, () => ({...}), ... ],
       prof: () => maClasse === PROF.id
     });
   ► Dans la banque, la BONNE réponse est toujours la première de « o » (le test mélange).
     Une fonction = question fabriquée au hasard (nombres, objets…) : impossible à apprendre par cœur.
   ► Prévoir au moins 15 éléments : 2 essais ratés de suite reçoivent 10 questions différentes.
   ► La page doit avoir les classes habituelles : .card .step-title .q-text .options .opt
     .feedback .btn-row .btn .btn-accent .btn-ghost .jude.
   ═══════════════════════════════════════════════════════════════ */
const TestEntree = (function () {
  const NB = 5, MAX_ERREURS = 2;
  /* Quand le test revient-il ? 'page' = à chaque ouverture de la page (pas pour un « Rejouer ») */
  const MODE = 'page';
  const reussis = {};          // TP réussis depuis l'ouverture de la page
  const vues = {};             // questions déjà posées (par TP), pour donner de nouvelles questions
  let T = null;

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
      const ordre = melange(it.o.map((_, i) => i));
      return { q: it.q, o: ordre.map(i => it.o[i]), a: ordre.indexOf(0), e: it.e };
    });
  }

  function avant(jouer, opt) {
    if (reussi(opt.tp)) return jouer();
    T = { opt, jouer, essai: 0 };
    accueil();
  }

  function accueil() {
    const prof = T.opt.prof && T.opt.prof();
    window.scrollTo({ top: 0 });
    T.opt.main.innerHTML = `
      <div class="card">
        <div class="step-title">Test d'entrée</div>
        <div class="jude"><span>Avant de jouer, montre-moi que tu as compris le TP : <strong>${NB} questions</strong>.
          Tu peux te tromper <strong>${MAX_ERREURS} fois</strong> au maximum. Ce test ne donne pas de points : les points, c'est dans le jeu !</span></div>
        <div class="btn-row">
          <button class="btn btn-accent" onclick="TestEntree._commencer()">Commencer le test ›</button>
          ${prof ? '<button class="btn btn-ghost" onclick="TestEntree._passer()">Passer (prof)</button>' : ''}
        </div>
      </div>`;
  }

  function commencer() {
    T.essai++;
    T.questions = tirer(T.opt);
    T.i = 0; T.erreurs = 0;
    question();
  }

  function question() {
    const it = T.questions[T.i];
    window.scrollTo({ top: 0 });
    T.opt.main.innerHTML = `
      <div class="card">
        <div class="step-title">Test d'entrée</div>
        <div class="q-count">Question ${T.i + 1} / ${NB}</div>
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
          <div class="jude"><span>Tu as fait ${T.erreurs} erreurs : c'est plus de ${MAX_ERREURS}. Relis la fiche du TP, puis réessaie avec de <strong>nouvelles questions</strong>.</span></div>
          <div class="btn-row">
            <a class="btn btn-ghost vers-fiche" href="${esc(T.opt.fiche)}">Ouvrir la fiche ›</a>
            <button class="btn btn-accent" onclick="TestEntree._commencer()">Nouvelles questions ›</button>
          </div>
        </div>`;
    }
  }

  function jouer() { const f = T.jouer; T = null; f(); }
  function passer() { reussis[T.opt.tp] = true; jouer(); }

  return { avant, reussi, MODE, _commencer: commencer, _repondre: repondre, _suite: suite, _jouer: jouer, _passer: passer };
})();
