/* ═══════════════════════════════════════════════════════════════
   Fenêtre « Règles du jeu » (demande de Denis, 2026-12-14)
   Remplace les pages d'explication des jeux : une fenêtre au style du tutoriel
   s'ouvre au lancement du jeu (après le test d'entrée), par-dessus le jeu, et se ferme d'un geste (✕).
   Règles courtes, écrites simplement, sans Jude.

   Le bouton « ? » du jeu rouvre la même fenêtre (plus de synthèse du cours dans le « ? »,
   Denis 14/12) ; la dernière étape garde le lien vers la fiche Rattraper du TP.

   ► Dans une page de jeu :
       Regles.definir({
         titre: 'Les montagnes russes',
         etapes: [ { titre: 'Le but', texte: '…' }, … ],   // ou une fonction qui renvoie la liste
         fiche: 'rattraper-tp1-2.html',                     // null s'il n'y a pas encore de fiche
         pause: on => { … }                                 // facultatif : met le jeu en pause pendant la lecture
       });
       Regles.lancement();   // au début de la partie : une fois par ouverture de la page (pas au « Rejouer »)
       Regles.ouvrir();      // bouton « ? » : à tout moment
   ═══════════════════════════════════════════════════════════════ */
const Regles = (function () {
  let dejaVu = false;

  const CSS = `
  .rg-voile { position: fixed; inset: 0; z-index: 9000; background: rgba(36,26,19,.62); display: flex; align-items: center; justify-content: center;
    padding: 16px; opacity: 0; transition: opacity .25s ease; touch-action: none; }
  .rg-voile.montree { opacity: 1; }
  .rg-bulle { width: min(520px, 100%); background: #f8f4f2; color: #000; border-radius: 0 22px 22px 22px; padding: 18px 22px 18px;
    box-shadow: 0 18px 50px rgba(0,0,0,.35); font-family: 'Open Sans', sans-serif; transform: translateY(8px); transition: transform .25s ease; }
  .rg-voile.montree .rg-bulle { transform: none; }
  .rg-tete { display: flex; align-items: center; gap: 10px; margin: -6px -10px 8px 0; }
  .rg-jeu { flex: 1; font-family: 'Montserrat', sans-serif; font-size: 13px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: #6f625a; margin: 0; }
  .rg-x { width: 44px; height: 44px; flex: 0 0 auto; border-radius: 50%; border: 0; background: #e9e1dc; color: #6b4f3b; font-size: 17px; font-weight: 700; cursor: pointer; }
  .rg-x:active { background: #cfc1b9; }
  .rg-fiche { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 14px; padding: 10px 14px;
    background: #ece4df; border-radius: 14px; color: #000; text-decoration: none; font-size: 15px; }
  .rg-fiche b { font-family: 'Montserrat', sans-serif; color: #6b4f3b; }
  .rg-haut { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .rg-compte { font-family: 'Montserrat', sans-serif; font-size: 12px; font-weight: 700; color: #6f625a; white-space: nowrap; }
  .rg-barre { flex: 1; height: 6px; background: #e9e1dc; border-radius: 99px; overflow: hidden; }
  .rg-barre i { display: block; height: 100%; background: #4ea62e; border-radius: 99px; transition: width .3s ease; }
  .rg-bulle h3 { font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: 22px; color: #6b4f3b; margin: 0 0 6px; line-height: 1.25; }
  .rg-bulle p { font-size: 17.5px; line-height: 1.5; margin: 0; }
  .rg-bulle p + p { margin-top: 8px; }
  .rg-btns { display: flex; justify-content: flex-end; gap: 10px; margin-top: 18px; }
  .rg-btns button { font-family: 'Montserrat', sans-serif; font-size: 16px; font-weight: 700; border-radius: 99px; padding: 10px 22px;
    min-height: 50px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .rg-prec { color: #6b4f3b; background: transparent; border: 2px solid #6b4f3b; }
  .rg-suiv { color: #fff; background: #4ea62e; border: 2px solid #4ea62e; min-width: 150px; }
  .rg-suiv:active { background: #3f8a24; } .rg-prec:active { background: #f0eae6; }
  .rg-prec[hidden] { display: none; }`;

  function styles() {
    if (document.getElementById('rg-css')) return;
    const s = document.createElement('style'); s.id = 'rg-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  let CFG = null, ouverte = false;
  function definir(cfg) { CFG = cfg; }
  function lancement() { if (!dejaVu) ouvrir(); }
  function ouvrir() {
    if (!CFG || ouverte) return;
    dejaVu = true; ouverte = true;
    styles();
    const E = typeof CFG.etapes === 'function' ? CFG.etapes() : CFG.etapes, n = E.length;
    const pause = on => { try { if (CFG.pause) CFG.pause(on); } catch (e) {} };
    pause(true);
    let i = 0;
    const voile = document.createElement('div');
    voile.className = 'rg-voile';
    voile.setAttribute('role', 'dialog'); voile.setAttribute('aria-modal', 'true');
    voile.innerHTML = `
      <div class="rg-bulle">
        <div class="rg-tete"><p class="rg-jeu">Les règles · ${CFG.titre}</p><button type="button" class="rg-x" aria-label="Fermer">✕</button></div>
        <div class="rg-haut"><span class="rg-compte"></span><span class="rg-barre"><i></i></span></div>
        <h3></h3><div class="rg-texte"></div>
        <div class="rg-btns"><button type="button" class="rg-prec">Précédent</button><button type="button" class="rg-suiv"></button></div>
      </div>`;
    document.body.appendChild(voile);
    const q = s => voile.querySelector(s);
    function afficher() {
      const e = E[i], der = i === n - 1;
      q('.rg-compte').textContent = (i + 1) + ' / ' + n;
      q('.rg-barre i').style.width = ((i + 1) / n * 100) + '%';
      q('h3').innerHTML = e.titre;
      q('.rg-texte').innerHTML = [].concat(e.texte).map(t => '<p>' + t + '</p>').join('') +
        (der && CFG.fiche ? `<a class="rg-fiche" href="${CFG.fiche}"><span>Tu ne comprends pas le TP ?</span><b>Ouvrir la fiche ›</b></a>` : '');
      q('.rg-prec').hidden = i === 0;
      q('.rg-suiv').textContent = der ? 'Jouer' : 'Suivant';
    }
    function fermer() {
      ouverte = false;
      voile.classList.remove('montree');
      setTimeout(() => voile.remove(), 250);
      pause(false);
    }
    q('.rg-suiv').onclick = () => { if (i < n - 1) { i++; afficher(); } else fermer(); };
    q('.rg-prec').onclick = () => { if (i > 0) { i--; afficher(); } };
    q('.rg-x').onclick = fermer;
    voile.onclick = ev => { if (ev.target === voile) fermer(); };
    afficher();
    requestAnimationFrame(() => requestAnimationFrame(() => voile.classList.add('montree')));
  }

  return { definir, lancement, ouvrir, fiche: () => (CFG && CFG.fiche) || null };   // fiche : pour le bouton de la page de fin (bilan.js)
})();
