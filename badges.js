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

  const COULEURS_NIV = ['#d9b98f', '#a8805f', '#6b4f3b', '#4ea62e'];
  const PICTOS = {
    explo: '<circle cx="0" cy="0" r="11" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M0 -8 L3.2 0 L0 8 L-3.2 0 Z" fill="#fff"/>',
    points: '<path d="M0 -11 L3.2 -3.6 L11 -3.4 L4.9 1.7 L7 9.4 L0 5 L-7 9.4 L-4.9 1.7 L-11 -3.4 L-3.2 -3.6 Z" fill="#fff"/>',
    marathon: '<path d="M-7 11 V-11" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><path d="M-6 -10 H9 L5.5 -4.5 L9 1 H-6 Z" fill="#fff"/>',
    parfait: '<path d="M-9 0 L-3 7 L10 -7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    regulier: '<rect x="-10" y="-8" width="20" height="18" rx="3" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M-10 -2 H10 M-5 -11 V-6 M5 -11 V-6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M-4 4 L-1 7 L5 1" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    champion: '<path d="M-11 7 L-11 -7 L-5 -1 L0 -10 L5 -1 L11 -7 L11 7 Z" fill="#fff"/>'
  };
  /* Médaille : deux rubans + disque. niveau 0 = pas encore gagné (gris) */
  function medaille(picto, niveau) {
    const c = niveau ? COULEURS_NIV[Math.min(niveau, 4) - 1] : '#e3d9d3';
    const ruban = niveau ? '#cfc1b9' : '#efe8e4';
    return `<svg class="med" viewBox="-33 -30 66 78" aria-hidden="true">
    <path d="M-15 10 L-22 44 L-13 39 L-7 46 L-2 14 Z" fill="${ruban}"/><path d="M15 10 L22 44 L13 39 L7 46 L2 14 Z" fill="${ruban}"/>
    <circle r="28" fill="${c}"/><circle r="22" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/>
    <g transform="scale(1.05)">${PICTOS[picto]}</g></svg>`;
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

  const BADGES = [
    { id: 'points', picto: 'points', nom: 'Les bâtisseurs', paliers: [50000, 100000, 250000, 500000],
      desc: () => `Les points de toute la classe, tous jeux confondus`, valeur: s => s.points, unite: 'points' },
    { id: 'marathon', picto: 'marathon', nom: 'Le marathon', paliers: [250, 500, 1000, 2500],
      desc: () => `Les parties jouées par toute la classe`, valeur: s => s.parties, unite: 'parties' },
    { id: 'explo', picto: 'explo', nom: 'Les explorateurs', paliers: () => [TP_DU_COURS().length],
      desc: () => `Au moins une partie au jeu de chaque TP`, valeur: s => TP_DU_COURS().filter(t => ((s.tp['TP ' + t.tp] || {}).parties || 0) > 0).length,
      reste: (v, p, s) => `Encore <b>${p - v} TP</b> : ` + TP_DU_COURS().filter(t => !((s.tp['TP ' + t.tp] || {}).parties)).map(t => t.tp).join(', ') },
    { id: 'parfait', picto: 'parfait', nom: 'Sans faute', paliers: [400],
      desc: () => `Une partie à 400 points`, valeur: s => Math.min(s.record || 0, 400),
      reste: v => `Record actuel : <b>${nb(v)} points</b>` },
    { id: 'regulier', picto: 'regulier', nom: 'La régularité', paliers: [4],
      desc: () => `Jouer 4 semaines d’affilée (les congés ne comptent pas)`, valeur: (s, c, tous) => Math.min(meilleureSuite(s, tous), 4),
      reste: (v, p) => `Meilleure suite : <b>${pluriel(v, 'semaine')}</b> sur ${p}` },
    { id: 'champion', picto: 'champion', nom: 'Les champions', paliers: [1],
      desc: () => `Être 1re du classement d’un TP`, valeur: (s, c, tous) => tpsPremiere(c, tous).length,
      sansPiste: true,
      reste: () => `Aucun TP pour l’instant. Ce badge se perd si une autre classe passe devant.`,
      gagne: (c, tous) => `1<sup>re</sup> au ${tpsPremiere(c, tous).map(tp => nomTP(tp)).join(', ')}. Attention : ce badge se perd si une autre classe passe devant !` }
  ];

  /* État de chaque badge pour la classe c : niveau gagné, prochain palier, avancement (0 à 1) */
  function etat(c, s, tous) {
    return BADGES.map(b => {
      const paliers = typeof b.paliers === 'function' ? b.paliers() : b.paliers;
      const v = b.valeur(s, c, tous);
      const niveau = paliers.filter(p => v >= p).length;
      const plusieurs = paliers.length > 1;
      const suivant = paliers[niveau];
      const base = niveau && plusieurs ? paliers[niveau - 1] : 0;
      const avance = suivant === undefined ? 1 : Math.max(0, Math.min(1, (v - base) / (suivant - base)));
      // couleur : niveau 1-4 pour les badges à paliers ; les autres, une fois gagnés, sont verts
      const couleur = !niveau ? 0 : plusieurs ? niveau : 4;
      return { b, paliers, v, niveau, plusieurs, suivant, avance, couleur };
    });
  }

  return { BADGES, COULEURS_NIV, PICTOS, medaille, meilleureSuite, tpsPremiere, etat, TP_DU_COURS };
})();
