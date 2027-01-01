/* ═══════════════════════════════════════════════════════════════
   Page de fin des jeux = « le tableau de l'atelier » (demande de Denis, 15/12/2026, modèle B, variante B3 : photo du TP)
   Remplace l'ancienne feuille « Bilan de partie ».
   À gauche : la partie (score qui monte, détail en cartes, conseil).
   À droite : la carte de la classe (place au classement avant / après la partie,
   nouveau badge ou prochain badge, les 6 badges). Badges = badges.js (les mêmes que le carnet).

   Rien de nouveau n'est envoyé : on lit l'action « stats » du script Google (totaux par classe)
   AVANT l'envoi des points, puis on y ajoute la partie qui vient d'être jouée.
   (Le script garde ces totaux en mémoire une minute : deux parties très rapprochées
   peuvent donc être comptées un peu en retard, sans gravité.)

   ► Dans une page de jeu (après classement.js, badges.js et regles.js) :
       Bilan.afficher(main, { tp: TP, jeu, points, lignes, message, classe: maClasse, rejouer: "lancer(0)" });
       Bilan.envoi('attente' | 'ok' | 'ko' | 'zero' | 'test')   // depuis sendPoints()
   ► lignes = [['Manche 1', '120 / 120'], …] : « a / b » donne une barre et une coche.
   ► Options (jeux du lexique, Denis 16/12) : photo: 'img/…jpg' (sinon la photo du TP), max: 300 (sinon 400),
     autre: "showHub()" (sinon le bouton « Autre jeu » mène à l'accueil),
     fiche: { href, texte } (sinon la fiche Rattraper du TP, montrée sous 200 points).
   ═══════════════════════════════════════════════════════════════ */
const Bilan = (() => {
  const nb = n => Math.round(n).toLocaleString('fr-BE');
  const TOUTES = [...CLASSES[1], ...CLASSES[2]];
  const ordinal = n => n ? `${n}<sup>${n === 1 ? 're' : 'e'}</sup>` : '–';
  const MAX = 400;   // un seul jeu par TP, 400 points maximum (Denis 9/12) ; un jeu du lexique peut donner un autre maximum (o.max)

  const CSS = `
  main.bilan-ecran { max-width: none !important; }
  .bl { display: grid; grid-template-columns: 1.05fr 1fr; gap: 14px; margin-top: 10px; font-family: 'Montserrat', sans-serif; color: #2b2420; }
  @media (max-width: 860px) { .bl { grid-template-columns: 1fr; } }
  .bl-carte { background: #fff; border: 2px solid #cfc1b9; border-radius: 0 26px 26px 26px; padding: 18px 22px; min-width: 0; }
  /* B3 (choix de Denis 15/12) : le score sur la photo du TP (img/tests), les badges posés sur un fond bois */
  .bl-partie { padding-top: 0; overflow: hidden; }
  .bl-photo { margin: 0 -22px 12px; height: 150px; background: #6b4f3b center 40% / cover no-repeat; position: relative; }
  .bl-photo::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(43,30,20,.78), rgba(43,30,20,.12)); }
  .bl-photo-in { position: absolute; left: 22px; right: 22px; bottom: 14px; z-index: 1; color: #fff; }
  .bl-eti { font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; opacity: .92; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bl-score { font-size: 60px; font-weight: 700; line-height: 1; text-shadow: 0 2px 8px rgba(0,0,0,.35); }
  .bl-score small { font-size: 20px; }
  .bl-lignes { display: grid; gap: 8px; }
  .bl-lignes.serre { grid-template-columns: 1fr 1fr; }
  .bl-ligne { display: grid; grid-template-columns: 30px 1fr auto; align-items: center; column-gap: 10px; row-gap: 6px; background: #f8f4f2; border-radius: 14px; padding: 9px 14px; font-size: 16px; line-height: 1.25; }
  .bl-ligne.sans, .bl-lignes.serre .bl-ligne.sans { grid-template-columns: 1fr auto; min-height: 46px; }
  .bl-lignes.serre .bl-ligne { font-size: 14.5px; padding: 8px 12px; grid-template-columns: 26px 1fr auto; }
  .bl-ico { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 700; font-size: 15px; background: #cfc1b9; }
  .bl-lignes.serre .bl-ico { width: 24px; height: 24px; font-size: 13px; }
  .bl-ico.ok { background: #4ea62e; } .bl-ico.ko { background: #c46a3c; }
  .bl-ligne b { color: #6b4f3b; white-space: nowrap; text-align: right; }
  .bl-barre { grid-column: 2 / 4; height: 6px; background: #e6ddd7; border-radius: 9px; overflow: hidden; }
  .bl-barre span { display: block; height: 100%; width: 0; background: #4ea62e; transition: width 1s ease .3s; }
  .bl-conseil { margin-top: 12px; border-left: 5px solid #6b4f3b; padding: 9px 14px; background: #f8f4f2; border-radius: 0 12px 12px 0; font-family: 'Open Sans', sans-serif; font-size: 15px; line-height: 1.45; }
  .bl-conseil a { display: inline-block; margin-top: 4px; font-family: 'Montserrat', sans-serif; font-weight: 700; color: #6b4f3b; text-decoration: none; }
  .bl-classe { background: linear-gradient(160deg, #8a6a50, #6b4f3b); color: #fff; border: 0; display: flex; flex-direction: column; }
  .bl-cl-haut { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
  .bl-cl-nom { font-size: 30px; font-weight: 700; }
  .bl-rang { background: rgba(255,255,255,.14); border-radius: 99px; padding: 8px 16px; font-size: 16px; }
  .bl-rang b { color: #9be07a; font-size: 20px; }
  .bl-rang sup { font-size: .6em; }
  .bl-une { margin: 14px 0; display: flex; align-items: center; gap: 14px; background: #fff8ee; color: #2b2420; border-radius: 18px; padding: 10px 16px; }
  .bl-une svg.med { width: 66px; height: 66px; flex: none; }
  .bl-une .t1 { font-size: 13px; font-weight: 700; color: #4ea62e; text-transform: uppercase; letter-spacing: .08em; }
  .bl-une .t1.brun { color: #8a7565; }
  .bl-une .t2 { font-size: 20px; font-weight: 700; line-height: 1.2; }
  .bl-une .t3 { font-size: 14px; color: #5a4a40; font-family: 'Open Sans', sans-serif; margin-top: 2px; line-height: 1.35; }
  .bl-une .t3 b { color: #2b2420; }
  .bl-une .pis { position: relative; height: 10px; background: #e6ddd7; border-radius: 9px; overflow: hidden; margin-top: 7px; }
  .bl-une .pis span { position: absolute; left: 0; top: 0; bottom: 0; background: #a8805f; }
  .bl-une .pis i { position: absolute; top: 0; bottom: 0; background: #4ea62e; transition: width 1s ease .5s; }
  .bl-une.neuf { animation: bl-pop .6s cubic-bezier(.3,1.6,.5,1) both .4s; box-shadow: 0 0 0 3px #9be07a; }
  .bl-une.neuf svg.med { animation: bl-tourne 1.2s ease both .6s; }
  @keyframes bl-pop { from { transform: scale(.6); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes bl-tourne { 0% { transform: rotate(-20deg) scale(.7); } 60% { transform: rotate(8deg) scale(1.1); } 100% { transform: none; } }
  .bl-grille { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px 2px; text-align: center; font-size: 12.5px; font-weight: 600; line-height: 1.2; }
  .bl-grille > div { color: #fff; }
  .bl-grille svg.med { width: 56px; height: 56px; display: block; margin: 0 auto 4px; filter: drop-shadow(0 4px 3px rgba(0,0,0,.3)); }
  .bl-grille .off { opacity: .55; }
  .bl-grille .off svg.med { filter: none; }
  .bl-grille small { display: block; font-weight: 400; font-size: 12px; opacity: .85; margin-top: 1px; }
  .bl-grille .neuf svg.med { filter: drop-shadow(0 0 10px #c9f0a8); animation: bl-tourne 1.2s ease both .6s; }
  .bl-etat { margin-top: auto; padding-top: 12px; font-size: 14px; font-family: 'Open Sans', sans-serif; color: rgba(255,255,255,.85); }
  .bl-etat b { color: #fff; }
  .bl-etat button { background: none; border: 0; color: #9be07a; font: inherit; font-weight: 700; text-decoration: underline; cursor: pointer; padding: 0; }
  .bl-vide { margin: auto 0; font-family: 'Open Sans', sans-serif; font-size: 16px; line-height: 1.5; color: rgba(255,255,255,.9); }
  .bl-btns { display: flex; gap: 12px; margin-top: 12px; }
  .bl-btns .btn { flex: 1; min-height: 56px; font-size: 17px; border-radius: 99px; font-family: 'Montserrat', sans-serif; font-weight: 700; text-decoration: none; display: flex; align-items: center; justify-content: center; }
  .bl-btns .bl-b { background: #6b4f3b; color: #fff; }
  .bl-btns .bl-t { background: #f0eae6; color: #6b4f3b; }
  `;
  let styleMis = false;
  function styles() {
    if (styleMis) return; styleMis = true;
    const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
  }

  /* ── Données ── */
  let periode = null;      // période en cours (classement remis à zéro à chaque rentrée), voir classement.js
  let C = null;            // la partie en cours de bilan
  async function chargerStats() {
    if (new URLSearchParams(location.search).has('demo-bilan')) return demo();   // aperçu avec des chiffres inventés
    if (!Classement.enLigne()) return null;
    const ctrl = new AbortController();
    const minuterie = setTimeout(() => ctrl.abort(), 15000);
    try {
      const rep = await fetch(CLASSEMENT_URL.trim() + '?action=stats', { signal: ctrl.signal, cache: 'no-store' });
      const json = await rep.json();
      if (!json.ok || !json.classes) throw new Error(json.erreur || 'pas de statistiques');
      periode = Classement.periodeDe(json);
      return json.classes;
    } finally { clearTimeout(minuterie); }
  }
  function lundi(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  const cleSemaine = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const vide = () => ({ parties: 0, points: 0, record: 0, tp: {}, jeux: {}, semaines: {} });
  const copie = o => JSON.parse(JSON.stringify(o));

  /* Les totaux de toutes les classes + la partie qui vient d'être jouée */
  function avecPartie(tous, classe, tp, jeu, points) {
    const t = copie(tous);
    const s = t[classe] = Object.assign(vide(), t[classe] || {});
    s.tp = s.tp || {}; s.jeux = s.jeux || {}; s.semaines = s.semaines || {};
    if (points >= 400 && jeu !== 'quiz') s.parfaites = Badges.parfaites(s) + 1;
    s.parties++; s.points += points; s.record = Math.max(s.record || 0, points);
    const ctp = 'TP ' + tp, cj = ctp + '|' + jeu;
    (s.tp[ctp] = s.tp[ctp] || { parties: 0, points: 0 }).parties++; s.tp[ctp].points += points;
    (s.jeux[cj] = s.jeux[cj] || { parties: 0, points: 0 }).parties++; s.jeux[cj].points += points;
    const k = cleSemaine(lundi(new Date())); s.semaines[k] = (s.semaines[k] || 0) + 1;
    return t;
  }
  /* Place au classement de la période : la même que dans le tableau des scores (les badges, eux, suivent toute l'année) */
  function rang(tous, classe) {
    const tps = TP_JEUX.map(t => t.tp);
    const pts = (c, s) => tps.reduce((t, tp) => t + (((s.tp || {})['TP ' + tp] || {}).points || 0), 0) - (periode ? Classement.pointsAvant(periode, c, tps) : 0);
    const l = Object.entries(tous).filter(([c]) => TOUTES.includes(c)).map(([c, s]) => [c, pts(c, s)]).filter(([, p]) => p > 0).sort((a, b) => b[1] - a[1]);
    return l.findIndex(([c]) => c === classe) + 1;
  }

  /* ── Carte de la classe ── */
  const texteReste = (e, s, c, tous) => Badges.texte(e, s, c, tous);   // textes courts communs (badges.js, Denis 15/12)
  function carteClasse() {
    const el = document.getElementById('bl-classe');
    if (!el || !C) return;
    const prof = C.classe === PROF.id;
    if (C.stats === undefined) { el.innerHTML = enTete(C.classe) + `<p class="bl-vide">Chargement des badges…</p>` + etat(); return; }
    if (C.stats === null) {
      el.innerHTML = enTete(prof ? null : C.classe) + `<p class="bl-vide">Les badges ne sont pas disponibles pour l’instant (pas de connexion ?).</p>` + etat();
      return;
    }
    // Mode prof : ses points ne vont à aucune classe. Exemple avec la 1re classe du classement (pour voir la carte).
    let classe = C.classe, note = '';
    if (prof) {
      const l = Object.entries(C.stats).filter(([c, s]) => TOUTES.includes(c) && s.points > 0).sort((a, b) => b[1].points - a[1].points);
      if (!l.length) { el.innerHTML = enTete(null) + `<p class="bl-vide">Mode prof : tes points ne comptent pour aucune classe.</p>` + etat(); return; }
      classe = l[0][0];
      note = `Mode prof : tes points ne comptent pour aucune classe. Exemple avec la ${classe}, 1<sup>re</sup> sur toute l’année.`;
    }
    const compte = !prof && C.envoi === 'ok' && C.points > 0;      // la partie est dans les totaux de la classe
    const avant = C.stats, apres = compte ? avecPartie(avant, classe, C.tp, C.jeu, C.points) : avant;
    const sAv = avant[classe] || vide(), sAp = apres[classe] || vide();
    const eAv = Badges.etat(classe, sAv, avant), eAp = Badges.etat(classe, sAp, apres);
    const rAv = rang(avant, classe), rAp = rang(apres, classe);
    const neufs = eAp.filter((e, i) => e.niveau > eAv[i].niveau);
    const gagnes = eAp.filter(e => e.niveau).length;

    let une;
    if (neufs.length) {
      const e = neufs[0];
      une = `<div class="bl-une neuf">${Badges.medaille(e.b.picto, e.couleur, e.niveau, e.paliers.length)}<div>
        <div class="t1">${neufs.length > 1 ? neufs.length + ' nouveaux badges !' : 'Nouveau badge !'}</div>
        <div class="t2">${e.b.nom}${e.plusieurs ? ' · niveau ' + e.niveau : ''}</div>
        <div class="t3">${neufs.length > 1 ? 'Et aussi : ' + neufs.slice(1).map(x => x.b.nom).join(', ') + '.' : 'Ta partie l’a fait gagner à ta classe !'}</div></div></div>`;
    } else {
      // le badge le plus proche de son prochain niveau (sauf « Les champions », qui ne se mesure pas)
      const proches = eAp.map((e, i) => [e, eAv[i]]).filter(([e]) => e.suivant !== undefined && !e.b.sansPiste).sort((a, b) => b[0].avance - a[0].avance);
      if (proches.length) {
        const [e, ea] = proches[0];
        const avant = ea.niveau === e.niveau ? ea.avance : 0;
        une = `<div class="bl-une">${Badges.medaille(e.b.picto, e.couleur, e.niveau, e.paliers.length)}<div style="flex:1;min-width:0">
          <div class="t1 brun">Prochain badge</div>
          <div class="t2">${e.b.nom}</div>
          <div class="pis"><span style="width:${avant * 100}%"></span><i style="left:${avant * 100}%;width:0" data-w="${Math.max(0, e.avance - avant) * 100}%"></i></div>
          <div class="t3">${Badges.defi(e)}. ${texteReste(e, sAp, classe, apres)}</div></div></div>`;
      } else une = `<div class="bl-une"><div><div class="t2">Tous les badges sont gagnés !</div><div class="t3">Bravo à toute la classe.</div></div></div>`;
    }
    const grille = eAp.map((e, i) => `<div class="${e.niveau ? '' : 'off'} ${e.niveau > eAv[i].niveau ? 'neuf' : ''}">${Badges.medaille(e.b.picto, e.couleur, e.niveau, e.paliers.length)}${e.b.nom}
      <small>${!e.niveau ? 'pas encore' : e.plusieurs ? 'niveau ' + e.niveau : 'gagné'}</small></div>`).join('');
    const place = rAp ? `<div class="bl-rang">${periode ? 'Depuis la rentrée' : 'Classement'} : <b>${ordinal(rAp)}${rAv && rAp < rAv ? ' ▲' : !rAv && compte ? ' ▲' : ''}</b>${rAv && rAp < rAv ? ` (avant : ${ordinal(rAv)})` : ''}</div>` : '';
    el.innerHTML = enTete(prof ? 'Exemple : la ' + classe : classe, place, prof) + une + `<div class="bl-grille">${grille}</div>` +
      etat(note || `${gagnes} badge${gagnes > 1 ? 's' : ''} sur ${eAp.length}.`);
    requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll('[data-w]').forEach(x => { x.style.width = x.dataset.w; })));
  }
  const enTete = (classe, place = '', brut = false) => `<div class="bl-cl-haut"><div class="bl-cl-nom">${!classe ? 'Mode prof' : brut ? classe : 'La ' + classe}</div>${place}</div>`;
  function etat(extra = '') {
    const pq = C.classe === PROF.id ? PROF.nom : 'la ' + C.classe;
    const t = {
      attente: `Envoi des points pour ${pq}…`,
      ok: C.classe === PROF.id ? '' : `<b>+${nb(C.points)} points</b> envoyés pour ${pq} !`,
      ko: `Les points n’ont pas pu être envoyés (pas de connexion ?). <button onclick="sendPoints()">Réessayer</button>`,
      zero: `Pas de points cette fois. Réessaie !`,
      test: `Version de test : ces points ne sont pas envoyés au classement.`
    }[C.envoi] || '';
    return `<div class="bl-etat">${t}${extra && t ? ' ' : ''}${extra}</div>`;
  }

  /* ── La page ── */
  function afficher(main, o) {
    styles();
    C = { tp: o.tp, jeu: o.jeu.id, points: Math.max(0, Math.round(o.points)), classe: o.classe, envoi: 'attente', stats: undefined };
    const fiche = o.fiche ? o.fiche.href : typeof Regles !== 'undefined' && Regles.fiche ? Regles.fiche() : null;
    const max = o.max || MAX;
    const photo = o.photo || `img/tests/tp${String(o.tp).replace('.', '-')}.jpg?v=2`;
    const lignes = o.lignes || [];
    const html = lignes.map(([nom, val]) => {
      const m = String(val).match(/^\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)/);
      if (!m) return `<div class="bl-ligne sans"><span>${nom}</span><b>${val}</b></div>`;   // pas de « a / b » : ni coche ni barre
      const r = Math.max(0, Math.min(1, parseFloat(m[1].replace(',', '.')) / parseFloat(m[2].replace(',', '.'))));
      return `<div class="bl-ligne"><span class="bl-ico ${r >= .7 ? 'ok' : 'ko'}">${r >= .7 ? '✓' : '!'}</span><span>${nom}</span><b>${val}</b>
        <div class="bl-barre"><span data-w="${r * 100}%"></span></div></div>`;
    }).join('');
    const conseil = o.message || '';
    const lienFiche = fiche && C.points < max / 2 ? `<br><a href="${fiche}">${o.fiche ? o.fiche.texte : 'Revoir la fiche du TP'} ›</a>` : '';
    main.classList.add('bilan-ecran');
    main.style.zoom = '';
    main.innerHTML = `
      <div class="bl">
        <div class="bl-carte bl-partie">
          <div class="bl-photo" style="background-image:url(${photo})">
            <div class="bl-photo-in">
              <div class="bl-eti">Ta partie · ${o.jeu.nom}</div>
              <div class="bl-score"><span id="bl-pts">0</span> <small>/ ${max} points</small></div>
            </div>
          </div>
          <div class="bl-lignes${lignes.length > 4 ? ' serre' : ''}">${html}</div>
          ${conseil || lienFiche ? `<div class="bl-conseil">${conseil}${lienFiche}</div>` : ''}
        </div>
        <div class="bl-carte bl-classe" id="bl-classe"></div>
      </div>
      <div class="bl-btns">
        <button class="btn bl-b" onclick="${o.rejouer}">Rejouer</button>
        ${o.autre ? `<button class="btn bl-t" onclick="${o.autre}">Autre jeu</button>` : '<a class="btn bl-t" href="index.html">Autre jeu</a>'}
        <a class="btn bl-t" href="ma-classe.html${C.classe && C.classe !== PROF.id ? '#' + C.classe : ''}">Les badges de ta classe</a>
      </div>`;
    // le score monte de 0 jusqu'aux points gagnés
    const cible = C.points, t0 = performance.now(), duree = 1200, el = document.getElementById('bl-pts');
    (function monte(t) {
      const k = Math.min(1, (t - t0) / duree), v = Math.round(cible * (1 - Math.pow(1 - k, 3)));
      if (el.isConnected) { el.textContent = v; if (k < 1) requestAnimationFrame(monte); }
    })(t0);
    requestAnimationFrame(() => requestAnimationFrame(() => main.querySelectorAll('.bl-barre [data-w]').forEach(x => { x.style.width = x.dataset.w; })));
    carteClasse();
    const ici = C;
    chargerStats().then(s => { if (C === ici) { C.stats = s; carteClasse(); } })
      .catch(() => { if (C === ici) { C.stats = null; carteClasse(); } });
  }
  function envoi(e) { if (!C) return; C.envoi = e; carteClasse(); }

  /* Chiffres inventés pour l'aperçu (?demo-bilan) — jamais utilisés en vrai */
  function demo() {
    const t = {};
    TOUTES.forEach((c, i) => {
      const s = vide(); s.points = 30000 + ((i * 37) % 17) * 5000; s.parties = 120 + i * 30; s.record = 300 + i * 5;
      TP_JEUX.forEach((x, j) => { if ((i + j) % 3) s.tp['TP ' + x.tp] = { parties: 10 + i, points: s.points / 7 + i * j * 50 }; });
      s.semaines[cleSemaine(lundi(new Date()))] = 3;
      t[c] = s;
    });
    return t;
  }

  return { afficher, envoi };
})();
