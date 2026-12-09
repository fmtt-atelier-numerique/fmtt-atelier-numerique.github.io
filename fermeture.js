/* ═══════════════════════════════════════════════════════════════
   Fermeture — « L'atelier est fermé » (toutes les pages)
   Ouvert du lundi au vendredi de 8 h à 18 h (heure de Bruxelles),
   fermé le week-end et pendant les congés scolaires FWB (liste CONGES ci-dessous,
   à compléter chaque année).
   À charger dans le <head> de chaque page, le plus haut possible :
     <script src="fermeture.js?v=5"></script>
   Accès prof : lien « Accès prof » sur l'écran fermé → code professeur
   (vérifié par son empreinte SHA-256, jamais écrit en clair) → l'appareil
   reste ouvert tant que le mode prof est actif (code tapé une fois sur l'appareil,
   ici, dans l'espace prof ou dans un jeu : voir mode-prof.js). Il se ferme
   seulement avec le bouton rouge « Mode prof · Se déconnecter » (choix de Denis 9/12/2026).
   Auto-évaluations (demande de Denis 9/12/2026) : bouton sur l'écran fermé → auto-evaluations.html,
   page sans fermeture.js, donc toujours ouverte (les jeux, le classement et les fiches restent fermés).
   Aperçu : ajouter ?ferme à l'adresse, avec en option &jour=AAAA-MM-JJ et &heure=
   (ex. index.html?ferme&jour=2026-12-12&heure=10 = un samedi à 10 h).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const OUVERTURE = 8;            // 8 h
  const FERMETURE = 18;            // 18 h
  // Congés scolaires FWB 2026-2027 (premier jour, dernier jour inclus). Source : calendrier officiel FWB.
  const CONGES = [
    ['2026-09-27', '2026-09-27', 'automne'],   // Fête de la Communauté française (dimanche)
    ['2026-10-19', '2026-10-30', 'automne'],   // Congé d'automne
    ['2026-11-02', '2026-11-02', 'jour'],      // Commémoration des défunts
    ['2026-11-11', '2026-11-11', 'jour'],      // Armistice
    ['2026-12-21', '2027-01-01', 'hiver'],     // Vacances d'hiver
    ['2027-02-22', '2027-03-05', 'detente'],   // Congé de détente
    ['2027-03-29', '2027-03-29', 'jour'],      // Lundi de Pâques
    ['2027-04-26', '2027-05-07', 'printemps'], // Vacances de printemps (avec l'Ascension)
    ['2027-05-17', '2027-05-17', 'jour'],      // Lundi de Pentecôte
    ['2027-07-03', '2027-08-29', 'ete'],       // Vacances d'été (rentrée le lundi 30 août 2027)
  ];
  // Empreinte du code prof : la même que dans classement.js et prof/classement-google.gs (changer les trois ensemble)
  const EMPREINTE_PROF = '455ae2dfc77dd77562c06dc893a49d84795a93e4f86ea2e92006940c870ec044';
  const CLE = 'fmtt-acces-prof';

  // Adresse de la page des auto-évaluations, à côté de ce script (marche aussi depuis m/)
  const PAGE_AUTOEVAL = (function () { try { return new URL('auto-evaluations.html', document.currentScript.src).href; } catch (e) { return '/auto-evaluations.html'; } })();
  const params = new URLSearchParams(location.search);
  const demo = params.has('ferme');

  // En aperçu, on fait comme s'il était 21 h 30 (ou le jour / l'heure donnés) au chargement.
  const decalage = demo ? (function () {
    const d = new Date(), faux = new Date(d);
    const j = /^(\d{4})-(\d{2})-(\d{2})$/.exec(params.get('jour') || '');
    if (j) faux.setFullYear(+j[1], +j[2] - 1, +j[3]);
    const hp = parseFloat(params.get('heure'));                 // ex. &heure=3.5 = 3 h 30
    if (hp >= 0 && hp < 24) faux.setHours(Math.floor(hp), Math.round((hp % 1) * 60), 0, 0); else faux.setHours(21, 30, 0, 0);
    return faux - d;
  })() : 0;
  const maintenant = () => new Date(Date.now() + decalage);

  // Date et heure à Bruxelles, quel que soit le réglage de l'appareil
  let fmt = null;
  try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); } catch (e) {}
  function bxl(d) {
    if (!fmt) return { jour: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, sem: d.getDay(), h: d.getHours() + d.getMinutes() / 60 };
    const p = {}; fmt.formatToParts(d).forEach(x => { p[x.type] = x.value; });
    return { jour: `${p.year}-${p.month}-${p.day}`, sem: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h: (+p.hour % 24) + (+p.minute) / 60 };
  }
  function conge(jour) { return CONGES.find(c => jour >= c[0] && jour <= c[1]) || null; }
  // Raison de la fermeture : null (ouvert), 'soir', 'weekend' ou le type de congé
  function raison(d) {
    const b = bxl(d), c = conge(b.jour);
    if (c) return c[2];
    if (b.sem === 0 || b.sem === 6) return 'weekend';
    if (b.h < OUVERTURE || b.h >= FERMETURE) return 'soir';
    return null;
  }
  function estFerme(d) { return raison(d) !== null; }
  // Accès prof = { e: empreinte, jusqua: heure de la prochaine ouverture } : il expire tout seul
  function accesProf() {
    try {
      // Mode prof : le code a déjà été vérifié avant d'être retenu (écran fermé, espace prof, jeux)
      if (localStorage.getItem('fmtt-code-prof')) return true;
      const a = JSON.parse(localStorage.getItem(CLE));
      if (a && a.e === EMPREINTE_PROF && maintenant().getTime() < a.jusqua) return true;
      localStorage.removeItem(CLE);
    } catch (e) { try { localStorage.removeItem(CLE); } catch (e2) {} }
    return false;
  }
  // Prochaine ouverture : on avance par quarts d'heure 
  function ouverture(d) {
    const Q = 15 * 60000;
    let t = Math.ceil(d.getTime() / Q) * Q;
    for (let i = 0; i < 96 * 120; i++, t += Q) if (!estFerme(new Date(t))) return new Date(t);
    return null;
  }

  if ((!estFerme(maintenant()) || accesProf()) && !demo) {
    // Ouvert : on revérifie souvent (page laissée ouverte le soir), et dès que la tablette
    // se rallume ou que l'élève revient sur l'onglet (Safari met les minuteries en pause).
    const verifier = function () { if (estFerme(maintenant()) && !accesProf()) location.reload(); };
    setInterval(verifier, 20000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) verifier(); });
    window.addEventListener('pageshow', verifier);
    window.addEventListener('focus', verifier);
    return;
  }

  /* ── Fermé : on cache la page et on affiche l'écran de fermeture ── */
  const racine = document.documentElement;
  racine.classList.add('atelier-ferme');
  const css = document.createElement('style');
  css.textContent = `
  html.atelier-ferme body > *:not(#fermeture) { display: none !important; }
  html.atelier-ferme body { margin: 0; background: #f8f4f2; }
  #fermeture { --brun:#6b4f3b; --taupe:#cfc1b9; --taupe-clair:#f0eae6;
    min-height: 100vh; min-height: 100dvh; box-sizing: border-box; padding: 22px 18px 16px; color: #000;
    font-family: 'Open Sans', system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; text-align: center; }
  #fermeture * { box-sizing: border-box; }
  #fermeture .f-centre { flex: 1; width: 100%; padding-bottom: 2vh; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  #fermeture h1 { font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: clamp(30px, 7vw, 48px); line-height: 1.1; margin: 0 0 14px; }
  #fermeture .f-bulle { position: relative; max-width: 560px; background: var(--taupe); border-radius: 0 26px 26px 26px;
    padding: 14px 22px 12px; font-family: 'Andika', sans-serif; font-size: 18px; line-height: 1.45; text-align: left; margin: 0 0 14px; display: flow-root; }
  #fermeture .f-bulle .sig { float: right; font-weight: 700; margin-left: 10px; }
  #fermeture .f-minuteur { width: 100%; max-width: 640px; padding: 4px 14px 0; }
  #fermeture .f-minuteur svg { width: 100%; height: auto; max-height: 210px; display: block; }
  #fermeture .f-reste { font-family: 'Montserrat', sans-serif; font-size: 15px; font-weight: 600; color: #555; margin: 10px 0 2px; }
  #fermeture .f-chiffres { font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: clamp(30px, 8vw, 44px);
    font-variant-numeric: tabular-nums; color: var(--brun); letter-spacing: .01em; }
  #fermeture .f-horaires { margin: 16px 0 0; border: 2px solid var(--taupe); border-radius: 0 18px 18px 18px; padding: 12px 22px;
    font-family: 'Montserrat', sans-serif; font-size: 16px; background: var(--taupe-clair); }
  #fermeture .f-horaires b { color: var(--brun); }
  #fermeture .f-autoeval { display: inline-flex; align-items: center; gap: 12px; margin: 16px 0 0; min-height: 52px; padding: 6px 20px 6px 8px;
    background: var(--brun); color: #fff; text-decoration: none; border-radius: 0 16px 16px 16px; font-family: 'Montserrat', sans-serif;
    font-weight: 700; font-size: 17px; -webkit-tap-highlight-color: transparent; }
  #fermeture .f-autoeval:active { background: #5a4231; }
  #fermeture .f-autoeval .ic { width: 40px; height: 40px; border-radius: 0 11px 11px 11px; background: #fff; color: var(--brun);
    display: flex; align-items: center; justify-content: center; }
  #fermeture .f-autoeval .ic svg { width: 26px; height: 26px; }
  #fermeture .f-autoeval .fl { font-size: 26px; line-height: 1; }
  @media (max-height: 820px) {   /* iPad couché (1180 × 732) : tout tient dans l'écran avec le bouton des auto-évaluations */
    #fermeture .f-minuteur svg { max-height: 165px; }
    #fermeture .f-horaires, #fermeture .f-autoeval { margin-top: 12px; }
  }
  #fermeture .f-prof { padding-top: 4px; font-size: 14px; }
  #fermeture .f-prof button.lien { background: none; border: 0; color: #777; font: inherit; text-decoration: underline;
    cursor: pointer; padding: 10px; }
  #fermeture .f-prof form[hidden] { display: none; }
  #fermeture .f-prof form { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; margin-top: 6px; }
  #fermeture .f-prof input { font: inherit; font-size: 16px; padding: 10px 14px; border: 2px solid var(--taupe); border-radius: 12px; min-width: 180px; }
  #fermeture .f-prof form button { font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: 15px; background: var(--brun);
    color: #fff; border: 0; border-radius: 12px; padding: 10px 18px; min-height: 44px; cursor: pointer; }
  #fermeture .f-erreur { color: #b3261e; font-weight: 600; min-height: 1.4em; margin: 6px 0 0; }
  #fermeture .f-signature { font-family: 'Montserrat', sans-serif; font-size: 13px; color: #777; margin: 4px 0 0; }
  `;
  (document.head || racine).appendChild(css);

  /* ── Engrenage : une grande roue entraînée par un pignon ──
     Chaque dent devient verte en passant contre le pignon (à droite), puis la couleur s'efface pendant le tour. */
  // Profil d'une roue de z dents, module m, centrée en (0,0), une dent centrée sur l'angle 0.
  function profil(z, m) {
    const rp = m * z / 2, rt = rp + m, rr = rp - 1.25 * m, p = 2 * Math.PI / z;
    const pt = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    let d = '';
    for (let k = 0; k < z; k++) {
      const a = k * p;
      d += (k ? 'L' : 'M') + pt(rr, a - 0.3 * p) + 'L' + pt(rt, a - 0.13 * p) + 'L' + pt(rt, a + 0.13 * p) + 'L' + pt(rr, a + 0.3 * p)
        + `A${rr.toFixed(2)} ${rr.toFixed(2)} 0 0 1 ` + pt(rr, a + 0.7 * p);
    }
    return d + 'Z';
  }
  const M = 8, Z = 22, z = 10;                 // module, dents de la grande roue, dents du pignon
  const P = 2 * Math.PI / Z;                   // pas angulaire de la grande roue
  const XG = 230, YG = 125, XP = XG + M * (Z + z) / 2;
  // Angle de départ du pignon : un creux en face de la dent 0 de la grande roue (au contact, à droite)
  const PHASE_P = 180 - 0.5 * (360 / z);

  function svgRoues() {
    const rp = M * Z / 2, rr = rp - 1.25 * M, rt = rp + M;
    const pt = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
    let dents = '';
    for (let k = 0; k < Z; k++) {
      const a = k * P;
      dents += `<path class="f-dent" d="M${pt(rr - 3, a - 0.3 * P)} L${pt(rt, a - 0.13 * P)} L${pt(rt, a + 0.13 * P)} L${pt(rr - 3, a + 0.3 * P)} Z" fill="#f0eae6" stroke="#000" stroke-width="2.2" stroke-linejoin="round"/>`;
    }
    const trous = [0, 1, 2, 3, 4, 5].map(k => { const a = k * Math.PI / 3; return `<circle cx="${(44 * Math.cos(a)).toFixed(1)}" cy="${(44 * Math.sin(a)).toFixed(1)}" r="11" fill="#f8f4f2" stroke="#000" stroke-width="2"/>`; }).join('');
    return `<svg viewBox="100 10 340 230" role="img" aria-label="Grande roue entraînée par un pignon">
      <g transform="translate(${XG} ${YG})"><g id="f-grande">${dents}
        <circle r="${rr.toFixed(1)}" fill="#e3eaec" stroke="#000" stroke-width="2.2"/>${trous}
        <circle r="14" fill="#fff" stroke="#000" stroke-width="2.2"/></g></g>
      <g transform="translate(${XP} ${YG})"><g id="f-pignon" transform="rotate(${PHASE_P})">
        <path d="${profil(z, M)}" fill="#cfc1b9" stroke="#000" stroke-width="2.2" stroke-linejoin="round"/>
        <circle r="11" fill="#fff" stroke="#000" stroke-width="2"/></g></g>
    </svg>`;
  }
  function animerRoues() {
    const TOUR = 36;                                    // secondes pour un tour de la grande roue
    const EFFACE = 1.5 * Math.PI;                       // la couleur disparaît sur 3/4 de tour
    const de = [240, 234, 230], vers = [39, 166, 136];  // taupe clair → vert de Jude
    const dents = Array.from(document.querySelectorAll('#fermeture .f-dent'));
    const G = document.getElementById('f-grande'), Pg = document.getElementById('f-pignon');
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    function image(t) {
      const tourne = calme ? 0 : ((t - t0) / 1000) * 360 / TOUR;   // degrés parcourus par la grande roue
      G.setAttribute('transform', `rotate(${tourne.toFixed(2)})`);
      Pg.setAttribute('transform', `rotate(${(PHASE_P - tourne * Z / z).toFixed(2)})`);
      dents.forEach((d, k) => {
        let ecart = (tourne * Math.PI / 180 + k * P) % (2 * Math.PI); if (ecart < 0) ecart += 2 * Math.PI;   // 0 = contre le pignon
        const v = ecart < EFFACE ? 1 - ecart / EFFACE : 0;
        d.setAttribute('fill', `rgb(${de.map((c, i) => Math.round(c + (vers[i] - c) * v)).join(',')})`);
      });
      if (!calme) requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
  }

  function message(r) {
    const quand = (function () {
      const o = ouverture(maintenant());
      if (!o) return 'à la rentrée';
      const b = bxl(o), auj = bxl(maintenant()).jour;
      const demain = bxl(new Date(maintenant().getTime() + 86400000)).jour;
      if (b.jour === auj) return 'tout à l’heure, à 8 h';
      if (b.jour === demain) return 'demain matin';
      return ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][b.sem] + ' ' + (+b.jour.slice(8)) + ' '
        + ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][+b.jour.slice(5, 7) - 1];
    })();
    if (r === 'soir') return `Les machines se reposent… et toi aussi&nbsp;! Range ta tablette et reviens ${quand}.`;
    if (r === 'weekend') return `C’est le week-end&nbsp;: l’atelier fait une pause. Profite bien, on se retrouve ${quand}&nbsp;!`;
    if (r === 'ete') return `C’est l’été&nbsp;! Les machines sont au repos jusqu’à la rentrée. Bonnes vacances&nbsp;!`;
    if (r === 'jour') return `Aujourd’hui, c’est congé&nbsp;! L’atelier rouvre ${quand}.`;
    return `Ce sont les vacances&nbsp;! Repose-toi bien. L’atelier rouvre ${quand}.`;
  }

  function construire() {
    const b = document.body;
    if (!b || document.getElementById('fermeture')) return;
    const div = document.createElement('div');
    div.id = 'fermeture';
    div.setAttribute('role', 'main');
    div.innerHTML = `
      <div class="f-centre">
        <h1>L’atelier est fermé</h1>
        <p class="f-bulle"><span id="f-message">${message(raison(maintenant()))}</span> <span class="sig">— Jude</span></p>
        <div class="f-minuteur">
          ${svgRoues()}
          <p class="f-reste">L’atelier rouvre dans</p>
          <div class="f-chiffres" id="f-chiffres">–</div>
        </div>
        <p class="f-horaires">Ouvert <b>du lundi au vendredi, de 8 h à 18 h</b><br>Fermé le week-end et pendant les congés scolaires</p>
        <a class="f-autoeval" href="${PAGE_AUTOEVAL}"><span class="ic" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="5" width="18" height="23" rx="2"/><path d="M12 5v-1h8v1"/><path d="M11 13l2 2 4-4M11 21l2 2 4-4M19 14h2M19 22h2"/></svg></span>Mes auto-évaluations, toujours ouvertes <span class="fl" aria-hidden="true">›</span></a>
      </div>
      <div class="f-prof">
        <button type="button" class="lien" id="f-prof-btn">Accès prof</button>
        <form id="f-prof-form" hidden>
          <input type="password" id="f-code" autocomplete="off" placeholder="Code professeur" aria-label="Code professeur">
          <button type="submit">Ouvrir</button>
        </form>
        <p class="f-erreur" id="f-erreur" aria-live="polite"></p>
      </div>
      <p class="f-signature">Cours de FMTT - Mr. Van Damme</p>`;
    b.appendChild(div);

    document.getElementById('f-prof-btn').onclick = function () {
      this.hidden = true;
      document.getElementById('f-prof-form').hidden = false;
      document.getElementById('f-code').focus();
    };
    document.getElementById('f-prof-form').onsubmit = async function (e) {
      e.preventDefault();
      const err = document.getElementById('f-erreur');
      try {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(document.getElementById('f-code').value.trim()));
        const hex = Array.from(new Uint8Array(buf)).map(x => x.toString(16).padStart(2, '0')).join('');
        if (hex === EMPREINTE_PROF) {
          const fin = ouverture(maintenant());
          try {
            localStorage.setItem(CLE, JSON.stringify({ e: EMPREINTE_PROF, jusqua: fin ? fin.getTime() : 0 }));
            // Mode prof (mode-prof.js) : les jeux et l'espace prof ne redemandent plus le code
            localStorage.setItem('fmtt-code-prof', document.getElementById('f-code').value.trim());
            localStorage.setItem('fmtt-classe', 'MVD');
          } catch (e2) {}
          location.href = location.pathname + location.hash;   // recharge sans ?ferme
        } else { err.textContent = 'Ce code ne marche pas.'; }
      } catch (e3) { err.textContent = 'Impossible de vérifier le code sur cet appareil.'; }
    };

    let cible = ouverture(maintenant());
    function tic() {
      const d = maintenant();
      if (!estFerme(d) && !demo) { location.reload(); return; }
      if (!cible || cible <= d) cible = ouverture(d);
      const el = document.getElementById('f-chiffres');
      if (!cible) { el.textContent = 'bientôt'; return; }
      const reste = Math.max(0, cible - d);
      const j = Math.floor(reste / 86400000), h = Math.floor(reste / 3600000) % 24, m = Math.floor(reste / 60000) % 60, s = Math.floor(reste / 1000) % 60;
      el.textContent = j > 0
        ? `${j} j ${h} h ${String(m).padStart(2, '0')} min`
        : `${h} h ${String(m).padStart(2, '0')} min ${String(s).padStart(2, '0')} s`;
    }
    tic();
    setInterval(tic, 1000);
    animerRoues();
  }
  if (document.body) construire(); else document.addEventListener('DOMContentLoaded', construire);
})();
