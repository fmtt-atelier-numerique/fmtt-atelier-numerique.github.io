/* ═══════════════════════════════════════════════════════════════
   Classement des classes — commun à tout le site (accueil + mini-jeux)

   Seuls la CLASSE et les POINTS sont envoyés : aucun nom d'élève.
   Les points arrivent dans une feuille Google Sheets de Mr. Van Damme
   (script : prof/classement-google.gs).

   ► Pour activer le classement en ligne, colle entre les guillemets
     l'adresse du script Google (elle finit par /exec).
     Tant que c'est vide : « mode essai », les points restent sur l'appareil.
   ═══════════════════════════════════════════════════════════════ */
const CLASSEMENT_URL = 'https://script.google.com/macros/s/AKfycbwefrYT7fIY7mPlubYXYT_eqUbwyet4_pwjjRR9XTo01VCUbssPtAowZJYB9d7ibkLoQw/exec';

const CLASSES = {
  1: ['1A', '1B', '1C', '1D', '1E', '1F', '1G', '1H'],
  2: ['2A', '2B', '2C', '2D', '2E', '2F', '2G', '2H', '2I']
};

/* « Classe » du professeur : protégée par un code (seule son empreinte SHA-256 est ici) */
const PROF = { id: 'MVD', nom: 'Mr Van Damme', empreinte: '455ae2dfc77dd77562c06dc893a49d84795a93e4f86ea2e92006940c870ec044' };
function nomClasse(c) { return c === PROF.id ? PROF.nom : c; }

/* Tous les TP qui ont des mini-jeux (pour le classement général et l'accueil).
   ► Ajouter une ligne à chaque nouveau TP.
   Les jeux de lexique (tous les mots du cours) sont rangés sous « TP 0.1 » dans la feuille Google
   (le script n'accepte que le format « TP x.y ») mais s'affichent « Lexique » (onglet). */
const TP_JEUX = [
  { tp: '1.1', nom: 'Situation problématique', lien: 'depassement-tp1-1.html' },
  { tp: '1.2', nom: 'Respect des conventions', lien: 'depassement-tp1-2.html' },
  { tp: '1.3', nom: 'Mon premier rapport de manipulation', lien: 'depassement-tp1-3.html' },
  { tp: '1.6', nom: 'Utilisation du pied à coulisse', lien: 'depassement-tp1-6.html' },
  { tp: '2.3', nom: 'La gestion de l’établi et du poste de travail', lien: 'depassement-tp2-3.html' },
  { tp: '2.4', nom: 'Les équipements et pictogrammes de sécurité', lien: 'depassement-tp2-4.html' },
  { tp: '2.5', nom: 'Les outils', lien: 'depassement-tp2-5.html' },
  { tp: '0.1', nom: 'Lexique : tous les mots du cours', lien: 'revisions.html', onglet: 'Lexique' }
];
const nomOnglet = t => t.onglet || 'TP ' + t.tp;

const Classement = (() => {
  const enLigne = () => CLASSEMENT_URL.trim() !== '';
  const CLE_ESSAI = 'fmtt-classement-essai';

  function lireEssai() {
    try { return JSON.parse(localStorage.getItem(CLE_ESSAI)) || {}; } catch (e) { return {}; }
  }

  async function appel(params) {
    const url = CLASSEMENT_URL.trim() + '?' + new URLSearchParams(params).toString();
    const ctrl = new AbortController();
    const minuterie = setTimeout(() => ctrl.abort(), 10000);
    try {
      const rep = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
      const json = await rep.json();
      if (!json.ok) { const err = new Error(json.erreur || 'refusé'); err.refus = true; throw err; }
      return json;
    } finally { clearTimeout(minuterie); }
  }

  /* → { classe: { points, parties } } */
  async function lire(tp) {
    if (!enLigne()) return lireEssai()[tp] || {};
    const r = await appel({ action: 'lire', tp: 'TP ' + tp });
    return r.classes || {};
  }

  /* Classement général : somme de tous les TP de TP_JEUX.
     deja = { '1.6': données } : scores d'un TP déjà reçus (ex. juste après l'envoi des points), pas relus */
  const CLE_DERNIER = 'fmtt-classement-general';   // dernier classement reçu : montré seulement s'il n'y a pas de connexion
  async function lireGeneral(deja = {}) {
    let tous = null, duJour = null;
    if (enLigne()) {
      // Une seule demande pour tous les TP (script Google du 9/12/2026) ; ancien script : une demande par TP
      try {
        const r = await appel({ action: 'tous' });
        if (r.tps) { tous = TP_JEUX.map(t => deja[t.tp] || r.tps['TP ' + t.tp] || {}); duJour = r.aujourdhui || null; }
      } catch (e) { if (!e.refus) throw e; }
    }
    if (!tous) tous = await Promise.all(TP_JEUX.map(t => deja[t.tp] || lire(t.tp)));
    const total = {};
    tous.forEach(data => Object.entries(data || {}).forEach(([c, v]) => {
      total[c] = total[c] || { points: 0, parties: 0 };
      total[c].points += v.points || 0;
      total[c].parties += v.parties || 0;
    }));
    // Parties jouées aujourd'hui par classe (tous les jeux, même les jeux retirés)
    if (duJour) Object.keys(total).concat(Object.keys(duJour)).forEach(c => {
      total[c] = total[c] || { points: 0, parties: 0 };
      total[c].aujourdhui = duJour[c] || 0;
    });
    if (enLigne()) try { localStorage.setItem(CLE_DERNIER, JSON.stringify(total)); } catch (e) {}
    return total;
  }

  async function empreinte(texte) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  async function codeProfValide(code) { return (await empreinte(String(code).trim())) === PROF.empreinte; }

  async function envoyer(tp, classe, jeu, points, code) {
    points = Math.max(0, Math.round(points));
    if (!enLigne()) {
      const d = lireEssai();
      d[tp] = d[tp] || {};
      const c = d[tp][classe] || { points: 0, parties: 0 };
      c.points += points; c.parties += 1;
      d[tp][classe] = c;
      localStorage.setItem(CLE_ESSAI, JSON.stringify(d));
      return d[tp];
    }
    // id = numéro unique de cette partie : si un essai est renvoyé (réponse trop lente), le serveur ne la compte qu'une fois
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const params = { action: 'ajouter', tp: 'TP ' + tp, classe, jeu, points, id };
    if (classe === PROF.id && code) params.code = code;
    // Coupure du Wi-Fi ou serveur lent : on réessaie tout seul (3 essais en tout).
    // Un refus du serveur (score impossible, mauvais code…) n'est jamais réessayé.
    const attentes = [0, 2000, 5000];
    let derniere;
    for (const ms of attentes) {
      if (ms) await new Promise(r => setTimeout(r, ms));
      try {
        const r = await appel(params);
        return r.classes || {};
      } catch (e) {
        derniere = e;
        if (e.refus) break;
      }
    }
    throw derniere;
  }

  /* Tableau HTML du classement (style injecté une seule fois) */
  function styles() {
    if (document.getElementById('cl-styles')) return;
    const s = document.createElement('style');
    s.id = 'cl-styles';
    s.textContent = `
      .cl-list { display: grid; gap: 6px; }
      .cl-row { display: grid; grid-template-columns: 34px 104px 1fr auto; align-items: center; gap: 10px;
        padding: 8px 10px; border-radius: 8px; background: #fff; border: 0.5px solid rgba(0,0,0,0.10); font-size: 14px; font-family: Montserrat, sans-serif; }
      .cl-row.moi { background: #fff; border: 2px solid #27a688; }
      /* Badges dans le tableau des scores (Denis 15/12) : petits écrous des badges gagnés, la ligne mène aux badges de la classe */
      .cl-list.avec-badges .cl-row { grid-template-columns: 34px 52px auto minmax(140px, 1fr) auto; }   /* Denis 15/12 : les scores prennent plus de place que les badges */
      .cl-list.avec-badges .cl-pts { font-size: 17px; }
      .cl-list.avec-badges .cl-barre { height: 14px; }
      a.cl-row { text-decoration: none; color: inherit; -webkit-tap-highlight-color: transparent; }
      a.cl-row:active { background: #f0eae6; }
      .cl-badges { display: flex; gap: 0; align-items: center; min-height: 24px; width: 216px; overflow: hidden; }
      .cl-badges svg.med { width: 24px; height: 24px; flex-shrink: 0; }
      .cl-fleche { color: #6b4f3b; font-size: 22px; line-height: 1; margin-left: 4px; }
      .cl-astuce-haut { display: flex; align-items: center; gap: 8px; background: #f0eae6; color: #6b4f3b; border-radius: 10px;
        padding: 9px 14px; margin: 0 0 10px; font: 700 15px Montserrat, sans-serif; }
      .cl-astuce-haut::before { content: ''; width: 20px; height: 20px; flex-shrink: 0;
        background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b4f3b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 11V5a2 2 0 0 1 4 0v6'/%3E%3Cpath d='M13 10a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L4.5 15a2 2 0 0 1 3.3-2.2L9 14.5'/%3E%3C/svg%3E") center / contain no-repeat; }
      .cl-voir { display: block; margin: 12px auto 0; min-height: 44px; padding: 8px 22px; border-radius: 99px; border: 2px solid #cfc1b9;
        background: #fff; color: #6b4f3b; font: 700 15px Montserrat, sans-serif; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      .cl-voir:active { background: #f0eae6; }
      /* Même design que le tableau des scores de l'accueil (style Manora), pour la fenêtre de la coupe dans les jeux (Denis 15/12) */
      .cl-manora { background: #fff; border: 2px solid #cfc1b9; border-radius: 0 22px 22px 22px; box-shadow: 0 1px 0 #f0eae6; color: #000; }
      .cl-manora .cl-entete { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 52px 10px 0; }
      .cl-manora .cl-entete h2 { font: 700 22px Montserrat, sans-serif; color: #6b4f3b; margin: 0; }
      .cl-manora .cl-actualiser { font: 700 14px Montserrat, sans-serif; color: #6b4f3b; background: #fff; border: 2px solid #cfc1b9; border-radius: 99px;
        padding: 8px 16px; min-height: 40px; cursor: pointer; }
      .cl-manora .cl-titre { color: #6f625a; }
      .cl-manora .cl-row { background: #f8f4f2; border-color: #f0eae6; grid-template-columns: 34px 128px 1fr auto; }
      .cl-manora .cl-list.avec-badges .cl-row { grid-template-columns: 34px 52px auto minmax(140px, 1fr) auto; }
      .cl-manora .cl-row.moi { background: #fff; border: 2px solid #4ea62e; }
      .cl-manora .cl-barre span { background: #4ea62e; }
      .cl-manora .cl-row:nth-child(1) .cl-barre span { background: #d9a400; }
      .cl-manora .cl-note { color: #6f625a; }
      .cl-rang { text-align: center; font-weight: 700; color: #6f625a; font-size: 15px; }
      .cl-classe { font-weight: 700; color: #000; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .cl-barre { height: 10px; border-radius: 99px; background: rgba(0,0,0,0.06); overflow: hidden; }
      .cl-barre span { display: block; height: 100%; border-radius: 99px; background: #27a688; }
      .cl-row:nth-child(1) .cl-barre span { background: #d9a400; }
      .cl-pts { font-weight: 700; color: #000; white-space: nowrap; font-variant-numeric: tabular-nums; }
      .cl-pts small { font-weight: 500; color: #8e8e93; font-size: 11px; }
      .cl-jour-total { color: #6f625a; font: 500 14px 'Open Sans', sans-serif; white-space: nowrap; }
      .cl-droite { display: inline-flex; align-items: center; gap: 14px; margin-left: auto; }
      .cl-jour-total b { color: #000; font-weight: 700; }
      .cl-vide { padding: 14px; text-align: center; color: #8e8e93; font-size: 13px;
        border: 1.5px dashed rgba(0,0,0,0.14); border-radius: 8px; }
      .cl-note { font-size: 12px; color: #8e8e93; margin-top: 8px; }
      .cl-tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 12px;
        -webkit-overflow-scrolling: touch; scrollbar-width: none; }
      .cl-tabs::-webkit-scrollbar { display: none; }
      .cl-tab { flex-shrink: 0; min-height: 40px; padding: 8px 14px; border-radius: 99px; border: 1px solid rgba(0,0,0,0.14);
        background: #fff; font: 600 13px Montserrat, sans-serif; color: #1f4450; cursor: pointer;
        -webkit-tap-highlight-color: transparent; white-space: nowrap; }
      .cl-tab.active { background: #1f4450; color: #fff; border-color: #1f4450; }
      .cl-tab.general.active { background: #1f4450; border-color: #1f4450; }
      .cl-titre { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; flex-wrap: wrap;
        font-size: 13px; color: #8e8e93; margin-bottom: 10px; }
      .cl-titre a { color: #4ea62e; font-weight: 600; text-decoration: none; }
      .cl-aide-btn { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px;
        margin-left: 6px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.14); background: #fff; color: #1f4450;
        font: 700 13px Montserrat, sans-serif; cursor: pointer; vertical-align: middle; position: relative;
        -webkit-tap-highlight-color: transparent; }
      .cl-aide-btn::after { content: ''; position: absolute; inset: -9px; }   /* zone tactile 44 px */
      .cl-aide-bg { position: fixed; inset: 0; background: rgba(20,20,30,0.45); z-index: 60; display: flex;
        align-items: center; justify-content: center; padding: 1rem; }
      .cl-aide { background: #f8f4f2; border-radius: 22px; max-width: 440px; width: 100%; padding: 1.5rem; position: relative;
        font-family: 'Open Sans', sans-serif; color: #000; font-size: 14px; line-height: 1.5; text-transform: none; letter-spacing: 0; font-weight: 400; }
      .cl-aide h2 { font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: 24px; color: #000; margin: 0 0 10px; }
      .cl-aide-ligne { display: flex; gap: 12px; align-items: center; padding: 8px 0; border-bottom: 0.5px solid rgba(0,0,0,0.07); }
      .cl-aide-ligne .stars { color: #6b4f3b; font-size: 18px; letter-spacing: 1px; width: 64px; flex-shrink: 0; }
      .cl-aide p { margin: 10px 0 0; }
      .cl-aide-close { position: absolute; top: 10px; right: 10px; width: 44px; height: 44px; border-radius: 50%; border: none;
        background: #f0eae6; font-size: 16px; cursor: pointer; color: #000; }
      .cl-essai { font-size: 12px; color: #7a4a00; background: #fff4e0; border-radius: 8px; padding: 8px 10px; margin-top: 8px; }
    `;
    document.head.appendChild(s);
  }

  function html(data, maClasse, limite, o = {}) {
    styles();
    // Le compte « Mr Van Damme » n'apparaît jamais dans le tableau (demande de Denis) : seules les classes sont classées
    const lignes = Object.entries(data || {})
      .filter(([c, v]) => c !== PROF.id && v && v.points > 0)
      .sort((a, b) => b[1].points - a[1].points);
    let out = '';
    if (!lignes.length) {
      out = `<div class="cl-vide">Pas encore de points. Joue pour faire gagner ta classe !</div>`;
    } else {
      const max = lignes[0][1].points;
      const medailles = ['🥇', '🥈', '🥉'];
      let montrees = lignes;
      if (limite && lignes.length > limite) {
        montrees = lignes.slice(0, limite);
        const idx = lignes.findIndex(([c]) => c === maClasse);
        if (idx >= limite) montrees.push(lignes[idx]);
      }
      const avecJour = montrees.some(([, v]) => v.aujourdhui !== undefined);
      const totalJour = lignes.reduce((s, [, v]) => s + (v.aujourdhui || 0), 0);
      // Seulement le total du jour, dans le titre du bloc, à la place de « Classement par TP » (demande de Denis 9/12 : pas par classe)
      if (avecJour) html.totalJour = totalJour;
      // o.badges (accueil, Denis 15/12) : une colonne de petits badges, et toucher la ligne ouvre les badges de la classe
      out = `<div class="cl-list${o.badges ? ' avec-badges' : ''}">` + montrees.map(([c, v]) => {
        const rang = lignes.findIndex(([x]) => x === c);
        const balise = o.liens ? `a href="ma-classe.html#${encodeURIComponent(c)}" aria-label="Les badges de la ${c}"` : 'div';
        return `<${balise} class="cl-row ${c === maClasse ? 'moi' : ''}" data-c="${c}">
          <span class="cl-rang">${medailles[rang] || (rang + 1)}</span>
          <span class="cl-classe">${nomClasse(c)}</span>
          ${o.badges ? '<span class="cl-badges"></span>' : ''}
          <span class="cl-barre"><span style="width:${Math.max(4, Math.round(v.points / max * 100))}%"></span></span>
          <span class="cl-pts">${v.points.toLocaleString('fr-BE')} <small>pts</small>${o.liens ? '<span class="cl-fleche" aria-hidden="true">›</span>' : ''}</span>
        </${o.liens ? 'a' : 'div'}>`;
      }).join('') + '</div>';
      if (maClasse && maClasse !== PROF.id && !lignes.some(([c]) => c === maClasse)) {
        out += `<p class="cl-note">${maClasse === PROF.id ? PROF.nom + " n'a" : 'La ' + maClasse + " n'a"} pas encore de points.</p>`;
      }
    }
    if (!enLigne()) out += `<div class="cl-essai">Mode essai : ce classement n'est visible que sur cet appareil.</div>`;
    return out;
  }

  /* Badges de chaque classe dans le tableau des scores (Denis 15/12/2026) : badges.js + action « stats »
     (les mêmes chiffres que la page des badges). Chargés après le classement : le tableau ne s'affiche pas moins vite.
     Le dernier résultat est gardé : sans connexion, on montre les badges de la dernière visite. */
  const CLE_BADGES = 'fmtt-badges-classes';
  // La demande « stats » part EN MÊME TEMPS que celle du classement (Denis 15/12 : les badges arrivaient après les scores) ;
  // une seule demande par affichage, même si on touche « Voir toutes les classes ».
  function lireStats() {
    if (typeof Badges === 'undefined' || !enLigne()) return Promise.resolve(null);
    return appel({ action: 'stats' }).then(r => {
      if (r.classes) try { localStorage.setItem(CLE_BADGES, JSON.stringify(r.classes)); } catch (e) {}
      return r.classes || null;
    }).catch(() => null);
  }
  function badgesDesLignes(zone, pStats) {
    if (typeof Badges === 'undefined') return;
    const remplir = stats => zone.querySelectorAll('.cl-row[data-c]').forEach(r => {
      const c = r.dataset.c, s = stats[c], cell = r.querySelector('.cl-badges');
      if (!s || !cell) return;
      cell.innerHTML = Badges.etat(c, s, stats).filter(e => e.niveau)
        .map(e => Badges.medaille(e.b.picto, e.couleur, e.niveau, e.paliers.length).replace('<svg ', `<svg role="img" aria-label="${e.b.nom}" `)).join('');
    });
    // en attendant : les badges de la dernière visite (tout de suite)
    try { const d = JSON.parse(localStorage.getItem(CLE_BADGES)); if (d) remplir(d); } catch (e) {}
    if (pStats) pStats.then(s => { if (s && zone.isConnected) remplir(s); });
  }

  /* Bloc du classement GÉNÉRAL seulement (top 10 + ta classe si elle est plus loin).
     Décision de Denis (06/12/2026) : le classement de chaque TP est seulement dans les carnets (ma-classe.html), visibles en mode prof depuis le 15/12.
     o.limite = nb de classes montrées (10 par défaut) */
  function bloc(el, maClasse, o = {}) {
    styles();
    const limite = o.limite || 10;
    async function afficher() {
      el.innerHTML = `
        ${o.liens ? '<p class="cl-astuce-haut">Touche une classe pour voir ses badges en détail.</p>' : ''}
        <div class="cl-tableau"><p class="cl-note">Chargement du classement…</p></div>`;
      const zone = el.querySelector('.cl-tableau');
      // « Aujourd'hui : N parties jouées » sur la ligne du titre, à gauche d'« Actualiser » (Denis 15/12) : élément .cl-jour-total de la page
      const jour = (el.closest('.ecran, .cl-manora') || document).querySelector('.cl-jour-total');
      if (jour) jour.innerHTML = '';
      // Toujours le classement à jour (demande de Denis 9/12). Le classement de la dernière visite
      // ne sert que s'il n'y a pas de connexion.
      let toutes = false;
      const pStats = o.badges ? lireStats() : null;   // en parallèle du classement
      // o.voirTout (Denis 15/12) : bouton « Voir toutes les classes » sous le top 10
      const montrer = (data, note = '') => {
        const n = Object.entries(data || {}).filter(([c, v]) => c !== PROF.id && v && v.points > 0).length;
        zone.innerHTML = html(data, maClasse, toutes ? 0 : limite, o) + note
          + (o.voirTout && n > limite ? `<button class="cl-voir">${toutes ? 'Voir moins' : 'Voir toutes les classes (' + n + ')'}</button>` : '');
        const btn = zone.querySelector('.cl-voir');
        if (btn) btn.onclick = () => { toutes = !toutes; montrer(data, note); if (!toutes) el.scrollIntoView({ block: 'nearest' }); };
        if (o.badges) badgesDesLignes(zone, pStats);
      };
      try {
        html.totalJour = null;
        montrer(await lireGeneral());
        const t = html.totalJour;
        if (t !== null && jour) jour.innerHTML = `Aujourd’hui : <b>${t}</b> partie${t > 1 ? 's' : ''} jouée${t > 1 ? 's' : ''}`;
      } catch (e) {
        let dernier = null;
        try { dernier = enLigne() && JSON.parse(localStorage.getItem(CLE_DERNIER)); } catch (e2) {}
        if (dernier) Object.values(dernier).forEach(v => { delete v.aujourdhui; });   // les parties du jour ne sont plus à jour
        if (dernier) montrer(dernier, '<p class="cl-note">Pas de connexion : classement de ta dernière visite.</p>');
        else zone.innerHTML = '<p class="cl-note">Classement indisponible pour l\'instant (pas de connexion ?).</p>';
      }
    }
    afficher();
    // Retour sur la page sans rechargement (flèche « Retour », geste de Safari, onglet resté ouvert) :
    // Safari remontre la page telle qu'elle était, avec les anciens points. On relit le classement
    // (bug signalé par les élèves le 11/12/2026 : « les points ne se mettent pas à jour »).
    let derniere = Date.now();
    const rafraichir = () => { derniere = Date.now(); afficher(); };
    window.addEventListener('pageshow', e => { if (e.persisted) rafraichir(); });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Date.now() - derniere > 30000) rafraichir();
    });
    return { actualiser: rafraichir };
  }

  /* Petit « ? » à placer à côté du titre du classement : explique comment gagner des points (plus d'étoiles depuis « un seul jeu par TP », 11/12) */
  function boutonAide() {
    styles();
    return `<button class="cl-aide-btn" onclick="Classement.aide()" aria-label="Comment gagner des points ?">?</button>`;
  }
  function aide() {
    styles();
    const bg = document.createElement('div');
    bg.className = 'cl-aide-bg';
    bg.innerHTML = `
      <div class="cl-aide" role="dialog" aria-label="Comment gagner des points ?">
        <button class="cl-aide-close" aria-label="Fermer">✕</button>
        <h2>Gagner des points</h2>
        <div>Chaque TP a <strong>un jeu</strong>. Avant de jouer, tu réussis un petit test de 5 questions.</div>
        <p>Plus tu réussis la partie, plus tu gagnes de points : jusqu'à <strong>400 points</strong> par partie. Tous tes points s'ajoutent au total de <strong>ta classe</strong>.</p>
        <p>Le classement additionne les points de <strong>tous les TP</strong>.</p>
      </div>`;
    const fermer = () => bg.remove();
    bg.addEventListener('click', e => { if (e.target === bg) fermer(); });
    bg.querySelector('.cl-aide-close').onclick = fermer;
    document.body.appendChild(bg);
  }

  return { lire, lireGeneral, envoyer, html, bloc, enLigne, codeProfValide, boutonAide, aide };
})();
