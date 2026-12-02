/* ═══════════════════════════════════════════════════════════════
   Fermeture du soir — « L'atelier est fermé » (toutes les pages)
   Fermé de 20 h à 7 h (heure de l'appareil), tous les jours.
   À charger dans le <head> de chaque page, le plus haut possible :
     <script src="fermeture.js?v=1"></script>
   Accès prof : lien « Accès prof » sur l'écran fermé → code professeur
   (vérifié par son empreinte SHA-256, jamais écrit en clair) → l'appareil
   reste ouvert ensuite.
   Aperçu : ajouter ?ferme à l'adresse (ex. index.html?ferme&heure=2 = comme à 2 h du matin).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const OUVERTURE = 7;    // heure d'ouverture
  const FERMETURE = 20;   // heure de fermeture
  // Empreinte du code prof : la même que dans classement.js et prof/classement-google.gs (changer les trois ensemble)
  const EMPREINTE_PROF = '455ae2dfc77dd77562c06dc893a49d84795a93e4f86ea2e92006940c870ec044';
  const CLE = 'fmtt-acces-prof';

  const params = new URLSearchParams(location.search);
  const demo = params.has('ferme');

  // En aperçu, on fait comme s'il était 21 h 30 (ou l'heure donnée par &heure=) au chargement.
  const decalage = demo ? (function () {
    const d = new Date(), faux = new Date(d);
    const hp = parseFloat(params.get('heure'));                 // ex. &heure=3.5 = 3 h 30
    if (hp >= 0 && hp < 24) faux.setHours(Math.floor(hp), Math.round((hp % 1) * 60), 0, 0); else faux.setHours(21, 30, 0, 0);
    return faux - d;
  })() : 0;
  const maintenant = () => new Date(Date.now() + decalage);

  function estFerme(d) {
    const h = d.getHours() + d.getMinutes() / 60;
    return h >= FERMETURE || h < OUVERTURE;
  }
  function accesProf() {
    try { return localStorage.getItem(CLE) === EMPREINTE_PROF; } catch (e) { return false; }
  }
  // Prochaine ouverture
  function ouverture(d) {
    const ouv = new Date(d); ouv.setHours(OUVERTURE, 0, 0, 0);
    if (d.getHours() >= OUVERTURE) ouv.setDate(ouv.getDate() + 1);
    return ouv;
  }

  if ((!estFerme(maintenant()) || accesProf()) && !demo) {
    // Ouvert : on revérifie de temps en temps (page laissée ouverte le soir)
    setInterval(function () { if (estFerme(maintenant()) && !accesProf()) location.reload(); }, 60000);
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
    min-height: 100vh; min-height: 100dvh; box-sizing: border-box; padding: 32px 18px 40px; color: #000;
    font-family: 'Open Sans', system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; text-align: center; }
  #fermeture * { box-sizing: border-box; }
  #fermeture .f-centre { flex: 1; width: 100%; padding-bottom: 12vh; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  #fermeture h1 { font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: clamp(30px, 7vw, 48px); line-height: 1.1; margin: 0 0 18px; }
  #fermeture .f-bulle { position: relative; max-width: 560px; background: var(--taupe); border-radius: 0 26px 26px 26px;
    padding: 14px 22px 12px; font-family: 'Andika', sans-serif; font-size: 18px; line-height: 1.45; text-align: left; margin: 0 0 26px; display: flow-root; }
  #fermeture .f-bulle .sig { float: right; font-weight: 700; margin-left: 10px; }
  #fermeture .f-minuteur { width: 100%; max-width: 640px; padding: 4px 14px 0; }
  #fermeture .f-minuteur svg { width: 100%; height: auto; max-height: 260px; display: block; }
  #fermeture .f-reste { font-family: 'Montserrat', sans-serif; font-size: 15px; font-weight: 600; color: #555; margin: 10px 0 2px; }
  #fermeture .f-chiffres { font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: clamp(30px, 8vw, 44px);
    font-variant-numeric: tabular-nums; color: var(--brun); letter-spacing: .01em; }
  #fermeture .f-horaires { margin: 26px 0 0; border: 2px solid var(--taupe); border-radius: 0 18px 18px 18px; padding: 12px 22px;
    font-family: 'Montserrat', sans-serif; font-size: 16px; background: var(--taupe-clair); }
  #fermeture .f-horaires b { color: var(--brun); }
  #fermeture .f-prof { padding-top: 24px; font-size: 14px; }
  #fermeture .f-prof button.lien { background: none; border: 0; color: #777; font: inherit; text-decoration: underline;
    cursor: pointer; padding: 10px; }
  #fermeture .f-prof form[hidden] { display: none; }
  #fermeture .f-prof form { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; margin-top: 6px; }
  #fermeture .f-prof input { font: inherit; font-size: 16px; padding: 10px 14px; border: 2px solid var(--taupe); border-radius: 12px; min-width: 180px; }
  #fermeture .f-prof form button { font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: 15px; background: var(--brun);
    color: #fff; border: 0; border-radius: 12px; padding: 10px 18px; min-height: 44px; cursor: pointer; }
  #fermeture .f-erreur { color: #b3261e; font-weight: 600; min-height: 1.4em; margin: 6px 0 0; }
  #fermeture .f-signature { font-family: 'Montserrat', sans-serif; font-size: 13px; color: #777; margin: 18px 0 0; }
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

  function construire() {
    const b = document.body;
    if (!b || document.getElementById('fermeture')) return;
    const div = document.createElement('div');
    div.id = 'fermeture';
    div.setAttribute('role', 'main');
    div.innerHTML = `
      <div class="f-centre">
        <h1>L’atelier est fermé</h1>
        <p class="f-bulle">Les machines se reposent… et toi aussi&nbsp;! Range ta tablette et reviens demain matin. <span class="sig">— Jude</span></p>
        <div class="f-minuteur">
          ${svgRoues()}
          <p class="f-reste">L’atelier rouvre dans</p>
          <div class="f-chiffres" id="f-chiffres">–</div>
        </div>
        <p class="f-horaires">Ouvert <b>tous les jours de ${OUVERTURE} h à ${FERMETURE} h</b></p>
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
          try { localStorage.setItem(CLE, EMPREINTE_PROF); } catch (e2) {}
          location.href = location.pathname + location.hash;   // recharge sans ?ferme
        } else { err.textContent = 'Ce code ne marche pas.'; }
      } catch (e3) { err.textContent = 'Impossible de vérifier le code sur cet appareil.'; }
    };

    function tic() {
      const d = maintenant();
      if (!estFerme(d) && !demo) { location.reload(); return; }
      const reste = Math.max(0, ouverture(d) - d);
      const h = Math.floor(reste / 3600000), m = Math.floor(reste / 60000) % 60, s = Math.floor(reste / 1000) % 60;
      document.getElementById('f-chiffres').textContent = `${h} h ${String(m).padStart(2, '0')} min ${String(s).padStart(2, '0')} s`;
    }
    tic();
    setInterval(tic, 1000);
    animerRoues();
  }
  if (document.body) construire(); else document.addEventListener('DOMContentLoaded', construire);
})();
