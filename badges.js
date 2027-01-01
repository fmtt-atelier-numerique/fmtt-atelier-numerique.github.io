/* ═══════════════════════════════════════════════════════════════
   Badges des classes — communs au carnet (ma-classe.html) et à la fin des jeux (bilan.js)
   Tout est calculé avec les totaux de l'action « stats » du script Google :
   rien de nouveau n'est envoyé ni enregistré.
   ► Paliers : changer les nombres de BADGES ci-dessous (Denis : certaines classes
     ont déjà 100 000 points le 14/12, d'où des paliers hauts).
   ► Couleurs des niveaux : bois clair, caramel, brun, vert (style de l'application).
   ► « tous » = les statistiques de toutes les classes ({ classe: { points, parties, record, tp, jeux, semaines } }).
   Demande de Denis (15/12/2026) : les badges apparaissent aussi à la fin de chaque jeu.
   ═══════════════════════════════════════════════════════════════ */
const Badges = (() => {
  const nb = n => Math.round(n).toLocaleString('fr-BE');
  const pluriel = (n, mot) => `${nb(n)} ${mot}${n > 1 ? 's' : ''}`;
  const TOUTES = [...CLASSES[1], ...CLASSES[2]];
  const nomTP = tp => { const t = TP_JEUX.find(x => 'TP ' + x.tp === tp); return t ? (t.onglet || tp) : tp; };

  const COULEURS_NIV = ['#d9782b', '#b3c1cb', '#f2b632', '#5fd0ef'];   // bronze, argent, or, diamant
  const PICTOS = {
    explo: '<circle cx="0" cy="0" r="11" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M0 -8 L3.2 0 L0 8 L-3.2 0 Z" fill="#fff"/>',
    points: '<path d="M0 -11 L3.2 -3.6 L11 -3.4 L4.9 1.7 L7 9.4 L0 5 L-7 9.4 L-4.9 1.7 L-11 -3.4 L-3.2 -3.6 Z" fill="#fff"/>',
    marathon: '<path d="M-7 11 V-11" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><path d="M-6 -10 H9 L5.5 -4.5 L9 1 H-6 Z" fill="#fff"/>',
    parfait: '<path d="M-9 0 L-3 7 L10 -7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    regulier: '<rect x="-10" y="-8" width="20" height="18" rx="3" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M-10 -2 H10 M-5 -11 V-6 M5 -11 V-6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M-4 4 L-1 7 L5 1" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    podium: '<rect x="-12" y="-1" width="8" height="11" fill="#fff"/><rect x="-4" y="-9" width="8" height="19" fill="#fff"/><rect x="4" y="3" width="8" height="7" fill="#fff"/>',
    fideles: '<path d="M0 10 C-14 1 -12 -10 -5 -10 C-2 -10 0 -8 0 -6 C0 -8 2 -10 5 -10 C12 -10 14 1 0 10 Z" fill="#fff"/>',
    qualite: '<path d="M-11 -4 L-6 -10 H6 L11 -4 L0 10 Z" fill="#fff"/><path d="M-11 -4 H11 M-4 -10 L-2 -4 L0 10 L2 -4 L4 -10" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.4"/>',
    mots: '<path d="M-12 -8 C-7 -10 -3 -9 0 -6 C3 -9 7 -10 12 -8 V9 C7 7 3 8 0 10 C-3 8 -7 7 -12 9 Z" fill="#fff"/><path d="M0 -6 V10" stroke="rgba(0,0,0,.25)" stroke-width="1.4"/>',
    atelier: '<path d="M-12 10 V-2 L0 -11 L12 -2 V10 Z" fill="#fff"/><rect x="-4" y="2" width="8" height="8" fill="rgba(0,0,0,.25)"/>',
    medaille: '<path d="M-7 -12 L-2 -3 M7 -12 L2 -3" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="0" cy="4" r="7.5" fill="#fff"/><path d="M0 -.5 L1.4 2.5 L4.6 2.8 L2.2 5 L2.9 8.2 L0 6.5 L-2.9 8.2 L-2.2 5 L-4.6 2.8 L-1.4 2.5 Z" fill="rgba(0,0,0,.28)"/>',
    progression: '<rect x="-12" y="5" width="5" height="6" fill="#fff"/><rect x="-4" y="1" width="5" height="10" fill="#fff"/><rect x="4" y="-3" width="5" height="14" fill="#fff"/><path d="M-11 -2 L5 -10 M0 -11.5 L6 -10.5 L3.5 -5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    champion: '<path d="M-11 7 L-11 -7 L-5 -1 L0 -10 L5 -1 L11 -7 L11 7 Z" fill="#fff"/>'
  };
  /* Médaille « écrou de l'atelier » (choix de Denis 15/12, style C) :
     écrou hexagonal à la couleur du niveau, anneau de progression (une part par niveau),
     numéro du niveau dans la pastille. couleur 0 = pas encore gagné (gris).
     niveau = niveau atteint, total = nombre de niveaux du badge (4, ou 3 pour le podium). */
  const TEINTES = [['#f6b77a', '#d9782b', '#8f4510'], ['#f4f7f9', '#b3c1cb', '#6f808c'], ['#ffe27a', '#f2b632', '#a87308'], ['#e4fbff', '#5fd0ef', '#1a7fa6']];   // bronze, argent, or, diamant (Denis 15/12 : couleurs vives, le dernier niveau = diamant)
  const GRIS = ['#ece5e0', '#d9cfc8', '#b9aca3'];
  let uid = 0;
  const hex = r => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i - Math.PI / 2; return (r * Math.cos(a)).toFixed(2) + ',' + (r * Math.sin(a)).toFixed(2); }).join(' ');
  function medaille(picto, couleur, niveau, total) {
    couleur = Math.min(couleur || 0, 4);
    if (niveau === undefined) niveau = couleur ? 1 : 0;
    total = total || 4;
    const [cl, cm, cf] = couleur ? TEINTES[couleur - 1] : GRIS, id = 'bdg' + (uid++);
    const fini = niveau >= total, R = 35, part = 2 * Math.PI / total, marge = total > 3 ? .12 : .1;
    const arcs = Array.from({ length: total }, (_, i) => {
      const a0 = -Math.PI / 2 + i * part + marge, a1 = a0 + part - 2 * marge;
      return `<path d="M${(R * Math.cos(a0)).toFixed(2)} ${(R * Math.sin(a0)).toFixed(2)} A${R} ${R} 0 0 1 ${(R * Math.cos(a1)).toFixed(2)} ${(R * Math.sin(a1)).toFixed(2)}" fill="none" stroke="${i < niveau ? (fini ? '#2fb6e0' : cm) : '#e3d9d3'}" stroke-width="4" stroke-linecap="round"/>`;
    }).join('');
    return `<svg class="med" viewBox="-40 -40 80 80" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cl}"/><stop offset=".6" stop-color="${cm}"/><stop offset="1" stop-color="${cf}"/></linearGradient></defs>
    ${arcs}
    <polygon points="${hex(29)}" fill="${cf}" transform="translate(0 2)"/><polygon points="${hex(29)}" fill="url(#${id})"/>
    <polygon points="${hex(23)}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.4"/>
    <polygon points="${hex(29)}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>
    <g transform="scale(1.05)" style="filter:drop-shadow(0 1.5px 0 rgba(0,0,0,.3))">${PICTOS[picto]}</g>
    ${fini ? '<path d="M-19 -15 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z M17 14 l1.1 2.8 2.8 1.1 -2.8 1.1 -1.1 2.8 -1.1 -2.8 -2.8 -1.1 2.8 -1.1 Z" fill="#fff" opacity=".95"/>' : ''}
    <circle cx="21" cy="-21" r="9" fill="${niveau ? (fini ? '#1a7fa6' : '#fff') : '#efe8e4'}" stroke="${niveau ? cf : '#d9cfc8'}" stroke-width="1.5"/>
    <text x="21" y="-17.7" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="700" font-size="9.5" fill="${fini ? '#fff' : niveau ? '#6b4f3b' : '#b9aca3'}">${niveau || '–'}</text></svg>`;
  }

  /* Plus longue suite de semaines où la classe a joué. Une semaine où AUCUNE classe
     n'a joué (congé, atelier fermé) ne casse pas la suite. */
  function meilleureSuite(s, tous) {
    const toutes = {};
    Object.values(tous).forEach(x => Object.entries(x.semaines || {}).forEach(([k, v]) => { toutes[k] = (toutes[k] || 0) + v; }));
    const cles = Object.keys(toutes).filter(k => toutes[k] > 0).sort();
    let suite = 0, meilleure = 0;
    cles.forEach(k => { if ((s.semaines || {})[k]) { suite++; meilleure = Math.max(meilleure, suite); } else suite = 0; });
    return meilleure;
  }

  const TP_DU_COURS = () => TP_JEUX.filter(t => !t.onglet);   // sans le lexique

  /* TP où la classe c est 1re */
  function tpsPremiere(c, tous) {
    return TP_JEUX.map(t => 'TP ' + t.tp).filter(tp => {
      const r = Object.entries(tous).filter(([x]) => TOUTES.includes(x)).map(([x, s]) => [x, ((s.tp || {})[tp] || {}).points || 0])
        .filter(([, p]) => p > 0).sort((a, b) => b[1] - a[1]);
      return r.length && r[0][0] === c;
    });
  }

  /* Place au classement général (points de tous les TP) ; 0 = pas encore de points */
  function rangGeneral(c, tous) {
    const l = Object.entries(tous).filter(([x, v]) => TOUTES.includes(x) && (v.points || 0) > 0).sort((a, b) => b[1].points - a[1].points);
    return l.findIndex(([x]) => x === c) + 1;
  }
  /* Moyenne de points par partie, sans le quiz en direct (une partie de quiz = toute la classe, jusqu'à 3000 pts) */
  const MIN_PARTIES_QUALITE = 20;
  function moyenne(s) {
    let n = 0, p = 0;
    Object.entries(s.jeux || {}).forEach(([k, v]) => { if (!/\|quiz$/.test(k)) { n += v.parties || 0; p += v.points || 0; } });
    return { n, m: n ? p / n : 0 };
  }
  const parfaites = s => s.parfaites !== undefined ? s.parfaites : ((s.record || 0) >= 400 ? 1 : 0);
  const semainesJouees = s => Object.values(s.semaines || {}).filter(v => v > 0).length;
  const ordinal = r => r === 1 ? '1<sup>re</sup>' : r + '<sup>e</sup>';
  const listeTP = (c, tous) => { const l = tpsPremiere(c, tous).map(tp => 'au ' + nomTP(tp)); return l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l.join(''); };
  /* Noms des niveaux de couleur (Denis 15/12 : bronze, argent, or, diamant) */
  const NOMS_NIV = ['Bronze', 'Argent', 'Or', 'Diamant'];
  const AVEC_ARTICLE = ['le bronze', 'l’argent', 'l’or', 'le diamant'];
  const couleurDe = (niveau, total) => !niveau ? 0 : niveau + Math.max(0, 4 - total);
  const prochain = e => AVEC_ARTICLE[couleurDe(e.niveau + 1, e.paliers.length) - 1];

  /* Textes courts (Denis 15/12 au soir : « simplifie ce qui est écrit dans les badges ») :
     « but » = ce qu'il faut faire, en quelques mots ; la ligne du bas est faite par texte() ci-dessous.
     unite = [singulier, pluriel]. */
  /* Points de la classe dans chaque période (les périodes terminées, puis celle en cours) */
  const parPeriode = (c, s) => { const f = Classement.periodesFinies().map(p => p[c] || 0); return [...f, Math.max(0, (s.points || 0) - f.reduce((a, b) => a + b, 0))]; };
  const trois = pts => TOUTES.filter(c => pts(c) > 0).sort((a, b) => pts(b) - pts(a)).slice(0, 3);
  const podiums = c => Classement.periodesFinies().filter(p => trois(x => p[x] || 0).includes(c)).length;
  const podiumEnCours = tous => trois(c => tous[c] ? parPeriode(c, tous[c]).pop() : 0);
  const BADGES = [
    { id: 'points', defi: 'points', picto: 'points', nom: 'Les bâtisseurs', paliers: [50000, 100000, 250000, 500000],
      but: 'Ta classe gagne des points dans tous les jeux.', valeur: s => s.points, unite: ['point', 'points'] },
    { id: 'marathon', defi: 'parties', picto: 'marathon', nom: 'Le marathon', paliers: [250, 500, 1000, 2500],
      but: 'Ta classe joue beaucoup de parties.', valeur: s => s.parties, unite: ['partie', 'parties'] },
    // (Denis 15/12) 4 niveaux : 3, 5, 8 et 10 semaines d'affilée ; une semaine où personne n'a joué (congé) ne casse pas la suite.
    { id: 'regulier', defi: 'semaines d’affilée', picto: 'regulier', nom: 'La régularité', paliers: [3, 5, 8, 10],
      but: 'Ta classe joue chaque semaine, sans en rater une.', valeur: (s, c, tous) => Math.min(meilleureSuite(s, tous), 10),
      unite: ['semaine d’affilée', 'semaines d’affilée'] },
    // 3 niveaux (Denis 15/12) : 1 = 3e, 2 = 2e, 3 = 1re du classement général ; baisse si la classe recule
    { id: 'podium', picto: 'podium', nom: 'Le podium de l’année', paliers: [1, 2, 3], peutBaisser: true, sansPiste: true,
      but: 'Ta classe est dans les 3 premières de l’année.',
      valeur: (s, c, tous) => { const r = rangGeneral(c, tous); return !r || r > 3 ? 0 : 4 - r; },
      defiTexte: e => `la ${['3<sup>e</sup>', '2<sup>e</sup>', '1<sup>re</sup>'][e.niveau]} place de l’année`,
      reste: (e, s, c, tous) => { const r = rangGeneral(c, tous); return r ? `Ta classe est ${ordinal(r)} sur toute l’année.` : 'Pas encore de points.'; },
      gagne: () => `Défi réussi : la 1<sup>re</sup> place de l’année !` },
    // (1/1/2027) 30 semaines était impossible : 25 semaines de jeu au maximum entre le 30/11/2026 et le 2/7/2027
    { id: 'fideles', defi: 'semaines de jeu', picto: 'fideles', nom: 'Les fidèles', paliers: [5, 10, 15, 20],
      but: 'Ta classe joue pendant beaucoup de semaines.', valeur: s => semainesJouees(s), unite: ['semaine', 'semaines'] },
    { id: 'qualite', defi: 'points de moyenne', picto: 'qualite', nom: 'La qualité', paliers: [200, 250, 300, 350],
      but: 'Ta classe fait de bons scores en moyenne.',
      valeur: s => { const x = moyenne(s); return x.n >= MIN_PARTIES_QUALITE ? Math.floor(x.m) : 0; },
      reste: (e, s) => { const x = moyenne(s);
        return x.n < MIN_PARTIES_QUALITE ? `Encore <b>${pluriel(MIN_PARTIES_QUALITE - x.n, 'partie')}</b> avant de compter la moyenne.` : null; } },
    { id: 'mots', defi: 'parties du lexique', picto: 'mots', nom: 'Les mots du cours', paliers: [25, 50, 100, 250],
      but: 'Ta classe joue aux jeux du lexique.', valeur: s => ((s.tp || {})['TP 0.1'] || {}).parties || 0, unite: ['partie', 'parties'] },
    // (Denis 15/12, remplace « L'atelier tout entier ») : parties à 400 points de la classe (pas le quiz).
    // « parfaites » vient du script Google ; sans le nouveau script, on compte 1 si le record de la classe est de 400.
    { id: 'parfait', defi: 'parties sans faute', picto: 'parfait', nom: 'Les sans-faute', paliers: [1, 5, 15, 100],
      but: 'Ta classe termine des parties avec 400 points.', valeur: s => parfaites(s), unite: ['partie sans faute', 'parties sans faute'] },
    // (Denis 1/1/2027) 2 badges liés aux périodes (le classement repart à zéro à chaque rentrée). Un niveau gagné ne se perd pas.
    { id: 'podiumperiode', picto: 'medaille', nom: 'Podium de période', paliers: [1, 2, 3, 4], sansPiste: true,
      but: 'Ta classe finit une période dans les 3 premières du classement.', valeur: (s, c) => podiums(c),
      defiTexte: e => e.suivant > 1 ? `finir ${e.suivant} périodes dans les 3 premières` : 'finir une période dans les 3 premières',
      reste: e => e.v ? `Déjà <b>${pluriel(e.v, 'podium')}</b>. Le suivant se joue à la fin de la période.` : 'Le podium compte à la fin de chaque période.',
      gagne: () => 'Défi réussi : 4 podiums !' },
    { id: 'progression', picto: 'progression', nom: 'La progression', paliers: [1, 2, 3],
      but: 'Ta classe fait plus de points que pendant la période d’avant.',
      valeur: (s, c) => parPeriode(c, s).filter((p, i, l) => i && p > l[i - 1]).length,
      avance: (s, c) => { const [av, p] = parPeriode(c, s).slice(-2); return p > av ? 0 : av ? p / av : 0; },
      defiTexte: () => 'faire mieux que la période d’avant',
      reste: (e, s, c) => { const [av, p] = parPeriode(c, s).slice(-2);
        return p > av ? 'Réussi pour cette période ! La suite après les prochaines vacances.' : `Déjà <b>${nb(p)}</b> points, encore <b>${nb(av - p + 1)}</b> !`; },
      gagne: () => 'Défi réussi : 3 fois mieux que la période d’avant !' },
    { id: 'champion', picto: 'champion', nom: 'Les champions', paliers: [1, 2, 3, 4], peutBaisser: true, sansPiste: true,   // 1re de 1, 2, 3 puis 4 TP (Denis 15/12)
      but: 'Ta classe a le plus de points de l’année dans plusieurs TP.', valeur: (s, c, tous) => tpsPremiere(c, tous).length,
      defiTexte: e => `la 1<sup>re</sup> place de l’année dans ${e.suivant > 1 ? e.suivant + ' TP' : 'un TP'}`,   // « 1re place » : Denis trouvait « être 1re » bizarre (15/12),
      reste: (e, s, c, tous) => e.v ? `Déjà la 1<sup>re</sup> place ${listeTP(c, tous)}.` : `Pas encore de TP gagné.`,
      gagne: (c, tous) => `Défi réussi : la 1<sup>re</sup> place ${listeTP(c, tous)} !` }
  ];
  BADGES.forEach(b => { b.desc = () => b.but; });   // ancien nom, gardé pour les pages pas encore mises à jour

  /* État de chaque badge pour la classe c : niveau gagné, prochain palier, avancement (0 à 1) */
  function etat(c, s, tous) {
    return BADGES.map(b => {
      const paliers = typeof b.paliers === 'function' ? b.paliers() : b.paliers;
      const v = b.valeur(s, c, tous);
      const niveau = paliers.filter(p => v >= p).length;
      const plusieurs = paliers.length > 1;
      const suivant = paliers[niveau];
      const base = niveau && plusieurs ? paliers[niveau - 1] : 0;
      const avance = suivant === undefined ? 1 : b.avance ? b.avance(s, c) : Math.max(0, Math.min(1, (v - base) / (suivant - base)));
      // couleur : niveau 1-4 pour les badges à paliers ; les autres, une fois gagnés, sont verts
      // (moins de 4 niveaux : on saute les premières couleurs, le dernier niveau est toujours vert)
      const couleur = !niveau ? 0 : plusieurs ? niveau + Math.max(0, 4 - paliers.length) : 4;
      return { b, paliers, v, niveau, plusieurs, suivant, avance, couleur };
    });
  }

  /* Total des niveaux gagnés (statistiques du prof) : 1 par niveau */
  const niveaux = (c, s, tous) => etat(c, s, tous).reduce((t, e) => t + e.niveau, 0);
  /* Classes rangées par niveaux de badges ; égalité = points de toute l'année → [[classe, niveaux, points], …] */
  const classement = tous => TOUTES.filter(c => tous[c] && tous[c].parties > 0).map(c => [c, niveaux(c, tous[c], tous), tous[c].points || 0])
    .sort((a, b) => b[1] - a[1] || b[2] - a[2]);

  /* Style « prochain défi » (choix de Denis 15/12 au soir) :
     ligne du haut = « Prochain défi : 100 000 points », ligne du bas = « Déjà 89 937, encore 10 063 ! » */
  function defi(e) {
    if (e.suivant === undefined) return '';
    return `Prochain défi : <b>${e.b.defiTexte ? e.b.defiTexte(e) : nb(e.suivant) + ' ' + e.b.defi}</b>`;
  }
  function texte(e, s, c, tous) {
    const b = e.b;
    if (e.suivant === undefined) return b.gagne ? b.gagne(c, tous) : 'Tous les défis sont réussis !';
    const r = b.reste ? b.reste(e, s, c, tous) : null;
    if (r) return r;
    return `Déjà <b>${nb(e.v)}</b>, encore <b>${nb(e.suivant - e.v)}</b> !`;
  }
  const nomNiveau = e => e.niveau ? NOMS_NIV[e.couleur - 1] : 'Pas encore';
  const nomProchain = e => NOMS_NIV[couleurDe(e.niveau + 1, e.paliers.length) - 1];

  return { BADGES, COULEURS_NIV, NOMS_NIV, PICTOS, medaille, parfaites, meilleureSuite, tpsPremiere, etat, niveaux, classement, podiumEnCours, defi, texte, nomNiveau, nomProchain, TP_DU_COURS };
})();
