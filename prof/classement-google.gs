/* ═══════════════════════════════════════════════════════════════
   Classement des classes — site FMTT de Mr. Van Damme
   Script à coller dans une feuille Google Sheets :
   Extensions › Apps Script, puis Déployer › Nouveau déploiement ›
   Application Web (Exécuter en tant que : moi ; Accès : Tout le monde).

   La feuille « Parties » se remplit toute seule :
   Date | TP | Classe | Jeu | Points.
   Pour remettre un classement à zéro : supprimer les lignes du TP concerné.
   ═══════════════════════════════════════════════════════════════ */

/** @OnlyCurrentDoc  (le script n'a accès qu'à CETTE feuille, rien d'autre) */

const CLASSES = ['1A','1B','1C','1D','1E','1F','1G','1H',
                 '2A','2B','2C','2D','2E','2F','2G','2H','2I'];
const PROF = 'MVD';             // « Mr Van Damme » : accepté seulement avec le bon code
const EMPREINTE_CODE_PROF = '455ae2dfc77dd77562c06dc893a49d84795a93e4f86ea2e92006940c870ec044';
const MAX_POINTS = 3000;        // une partie ne peut pas rapporter plus (anti-triche)
const MAX_PAR_MINUTE = 40;      // parties maximum par minute et par classe

/* Horaires de l'atelier (les mêmes que dans fermeture.js : changer les deux ensemble).
   En dehors de ces heures, les points des classes sont refusés (le compte prof, lui, est toujours accepté).
   L'heure vient du serveur Google : changer l'heure de la tablette ne sert à rien. */
const OUVERTURE = 8;            // 8 h
const FERMETURE = 18;           // 18 h
const TOLERANCE_MIN = 3;        // une partie finie à 18 h 02 est encore acceptée
const CONGES = [                // premier jour, dernier jour inclus (congés FWB 2026-2027)
  ['2026-09-27', '2026-09-27'], ['2026-10-19', '2026-10-30'], ['2026-11-02', '2026-11-02'],
  ['2026-11-11', '2026-11-11'], ['2026-12-21', '2027-01-01'], ['2027-02-22', '2027-03-05'],
  ['2027-03-29', '2027-03-29'], ['2027-04-26', '2027-05-07'], ['2027-05-17', '2027-05-17'],
  ['2027-07-03', '2027-08-29']
];
function ouvertA(d) {
  const jour = Utilities.formatDate(d, 'Europe/Brussels', 'yyyy-MM-dd');
  if (CONGES.some(function (c) { return jour >= c[0] && jour <= c[1]; })) return false;
  if (Number(Utilities.formatDate(d, 'Europe/Brussels', 'u')) >= 6) return false;   // 6 = samedi, 7 = dimanche
  const h = Number(Utilities.formatDate(d, 'Europe/Brussels', 'H')) + Number(Utilities.formatDate(d, 'Europe/Brussels', 'm')) / 60;
  return h >= OUVERTURE && h < FERMETURE;
}
function atelierOuvert() {
  const d = new Date();
  return ouvertA(d) || ouvertA(new Date(d.getTime() - TOLERANCE_MIN * 60000));
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  let res;
  try {
    res = p.action === 'ajouter' ? ajouter(p)
        : p.action === 'stats' ? statistiques()
        : p.action === 'tous' ? tous()
        : lire(String(p.tp || ''));
  } catch (err) {
    res = { ok: false, erreur: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(res))
    .setMimeType(ContentService.MimeType.JSON);
}

function feuille() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Parties');
  if (!sh) {
    sh = ss.insertSheet('Parties');
    sh.appendRow(['Date', 'TP', 'Classe', 'Jeu', 'Points']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function empreinte(texte) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texte, Utilities.Charset.UTF_8)
    .map(function (b) { return ((b + 256) % 256).toString(16).padStart(2, '0'); }).join('');
}

function tpValide(tp) { return /^TP \d{1,2}\.\d{1,2}$/.test(tp); }

function ajouter(p) {
  const tp = String(p.tp || '');
  const classe = String(p.classe || '').toUpperCase();
  const jeu = String(p.jeu || '').replace(/[^a-z0-9-]/gi, '').slice(0, 30);
  const points = Math.round(Number(p.points));
  const estProf = classe === PROF && empreinte(String(p.code || '')) === EMPREINTE_CODE_PROF;
  if (!tpValide(tp) || (CLASSES.indexOf(classe) < 0 && !estProf) || !jeu || !(points >= 0 && points <= MAX_POINTS)) {
    return { ok: false, erreur: 'refusé' };
  }
  if (!estProf && !atelierOuvert()) return { ok: false, erreur: 'atelier fermé' };
  const cache = CacheService.getScriptCache();
  // Numéro de la partie (envoyé par le site) : si la tablette renvoie la même partie
  // parce que la réponse a tardé, on ne l'écrit pas deux fois.
  const id = String(p.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 24);
  const cle = 'rythme-' + classe;
  const n = Number(cache.get(cle) || 0);
  if (n >= MAX_PAR_MINUTE) return { ok: false, erreur: 'trop de parties en une minute' };
  cache.put(cle, String(n + 1), 60);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (id && cache.get('partie-' + id)) return lire(tp);   // déjà notée
    if (id) cache.put('partie-' + id, '1', 900);
    const sh = feuille();
    sh.appendRow([new Date(), tp, classe, jeu, points]);
    // Les totaux gardés en mémoire sont mis à jour tout de suite (pas besoin de tout relire)
    const t = totauxEnCache(cache);
    if (t && t.lignes + 1 === sh.getLastRow() - 1 && t.jour === aujourdhui()) {   // rien n'a changé à la main depuis : on ajoute juste cette partie
      const c = (t.tps[tp] = t.tps[tp] || {});
      const v = (c[classe] = c[classe] || { points: 0, parties: 0 });
      v.points += points; v.parties += 1;
      t.aujourdhui = t.aujourdhui || {};
      t.aujourdhui[classe] = (t.aujourdhui[classe] || 0) + 1;
      t.lignes += 1;
      rangerTotaux(cache, t);
    } else {
      cache.remove('totaux');
    }
  } finally {
    lock.releaseLock();
  }
  return lire(tp);
}

/* ═══════════════════════════════════════════════════════════════
   Boîte à idées des élèves (page idees.html, lien « Une idée ? » de l'accueil)
   Chaque idée est notée dans l'onglet « Idées » de cette feuille
   (copie de secours) puis envoyée dans la base Notion « Idées des élèves ».

   ► La clé Notion n'est JAMAIS écrite ici : elle est rangée dans
     ⚙️ Paramètres du projet › Propriétés du script › NOTION_TOKEN.
   ═══════════════════════════════════════════════════════════════ */
const NOTION_BASE = '42706c6a91f5817ea076cb801fff8323';   // base « Boîte à idées » (Auteur = Élève)
const TYPES_IDEE = ['Jeu', 'Amélioration du site', 'Autre'];
const IDEE_MAX_CAR = 300;
const IDEES_PAR_10_MIN = 15;    // pour tout le site, par tranche de 10 minutes
                                // (la classe n'est plus demandée depuis le 2026-12-06)
const IDEES_PAR_JOUR = 80;      // pour tout le site

function doPost(e) {
  let res;
  try {
    const p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (p.action === 'idee') res = ajouterIdee(p);
    else if (p.action === 'bug') res = ajouterBug(p);            // voir « Signalements de bugs » en bas
    else if (p.action === 'lireBugs') res = lireBugs(p);
    else if (p.action === 'marquerBugs') res = marquerBugs(p);
    else res = { ok: false, erreur: 'action inconnue' };
  } catch (err) {
    res = { ok: false, erreur: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(res))
    .setMimeType(ContentService.MimeType.JSON);
}

function ajouterIdee(p) {
  const type = String(p.type || '');
  const classe = String(p.classe || '').toUpperCase();
  const texte = String(p.texte || '').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim().slice(0, IDEE_MAX_CAR);
  if (p.site) return { ok: true };                       // case piège remplie par un robot : on ignore
  // Classe facultative : acceptée si une ancienne page l'envoie encore, sinon vide.
  if (TYPES_IDEE.indexOf(type) < 0 || (classe && CLASSES.indexOf(classe) < 0) || texte.length < 5) {
    return { ok: false, erreur: 'refusé' };
  }
  if (!estProf && !atelierOuvert()) return { ok: false, erreur: 'atelier fermé' };
  const cache = CacheService.getScriptCache();
  // Numéro de la partie (envoyé par le site) : si la tablette renvoie la même partie
  // parce que la réponse a tardé, on ne l'écrit pas deux fois.
  const id = String(p.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 24);
  const cle10 = 'idees-10min';
  const cleJour = 'idees-jour-' + Utilities.formatDate(new Date(), 'Europe/Brussels', 'yyyy-MM-dd');
  const n10 = Number(cache.get(cle10) || 0);
  const nJour = Number(cache.get(cleJour) || 0);
  if (n10 >= IDEES_PAR_10_MIN || nJour >= IDEES_PAR_JOUR) return { ok: false, erreur: 'trop d\'idées' };
  cache.put(cle10, String(n10 + 1), 600);
  cache.put(cleJour, String(nJour + 1), 21600);

  // Tri automatique. L'élève reçoit toujours « merci » : il ne sait pas si son idée a été écartée.
  const propre = masquerCoordonnees(texte);
  let raison = trierIdee(propre);
  const cleDoublon = 'idee-' + empreinte(normaliser(propre)).slice(0, 32);
  if (!raison && cache.get(cleDoublon)) raison = 'doublon (même texte déjà reçu aujourd\'hui)';
  cache.put(cleDoublon, '1', 21600);
  // Idée écartée : elle ne va PAS dans Notion (choix de Mr Van Damme). Seule trace : une ligne
  // dans l'onglet « Idées » de cette feuille, avec la raison, au cas où il faudrait vérifier.
  const envoyee = raison ? false : envoyerANotion(type, classe, propre, 'Nouvelle', '');

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Idées');
  if (!sh) {
    sh = ss.insertSheet('Idées');
    sh.appendRow(['Date', 'Classe', 'Type', 'Idée', 'Tri automatique', 'Dans Notion']);
    sh.setFrozenRows(1);
  }
  // L'apostrophe devant le texte empêche une « formule » tapée par un élève de s'exécuter.
  sh.appendRow([new Date(), classe || '—', type, "'" + propre, raison ? 'écartée : ' + raison : 'gardée', raison ? '—' : (envoyee ? 'oui' : 'NON')]);
  return { ok: true };
}

/* ── Tri automatique des idées ────────────────────────────────────
   Renvoie la raison si l'idée est à écarter, sinon '' (idée gardée).
   Les idées écartées ne vont pas dans Notion : elles restent seulement
   dans l'onglet « Idées » de la feuille (colonne « Tri automatique »). */

// Mots grossiers ou insultes : comparés MOT PAR MOT (« con » n'attrape pas « construire »).
const MOTS_GROSSIERS = ['con', 'cons', 'conne', 'connes', 'pute', 'putes', 'putain', 'pd', 'pede', 'tg', 'ftg', 'fdp', 'ntm', 'nique', 'niquer', 'nik',
  'salope', 'salaud', 'bite', 'bites', 'teub', 'zizi', 'couille', 'couilles', 'cul', 'chier', 'abruti', 'abrutis', 'debile', 'debiles', 'gogol', 'mongol',
  'fuck', 'shit', 'bitch', 'porn', 'porno', 'sexe', 'caca', 'prout', 'nichon', 'nichons', 'zgeg', 'bouffon', 'bouffons'];
// Débuts de mots grossiers (« connard », « connasse », « enculé », « merdique »…).
const DEBUTS_GROSSIERS = ['connar', 'connas', 'conas', 'encul', 'niqu', 'batar', 'salop', 'merd', 'enfoir', 'petass', 'pouffi', 'branl', 'pedal', 'tapette'];
// « nul / pourri » ne comptent que dans un texte très court : « le jeu des paires est nul, il faudrait… » reste une remarque utile.
const MOTS_MOQUEURS = ['nul', 'nulle', 'pourri', 'pourrie', 'naze', 'lol', 'mdr', 'ptdr'];

function normaliser(t) {
  return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/@/g, 'a').replace(/\$/g, 's')
    .replace(/([a-z])\1+/g, '$1');                     // « merdeeee » → « merde », « connard » → « conard »
}

function trierIdee(texte) {
  const n = normaliser(texte);
  const mots = n.match(/[a-z]+/g) || [];
  const grossiers = MOTS_GROSSIERS.map(normaliser);
  const debuts = DEBUTS_GROSSIERS.map(normaliser);
  const moqueurs = MOTS_MOQUEURS.map(normaliser);
  for (const m of mots) {
    if (grossiers.indexOf(m) >= 0 || debuts.some(function (d) { return m.indexOf(d) === 0; })) return 'mot grossier (« ' + m + ' »)';
  }
  if (mots.length <= 5) {
    const moq = mots.filter(function (m) { return moqueurs.indexOf(m) >= 0; });
    if (moq.length) return 'moquerie, pas une idée (« ' + moq[0] + ' »)';
  }
  const lettres = n.replace(/[^a-z]/g, '');
  const vraisMots = mots.filter(function (m) { return m.length >= 2; });
  if (lettres.length < 12 || vraisMots.length < 3) return 'trop court pour être une idée';
  if (new Set(lettres.split('')).size < 7) return 'charabia (trop peu de lettres différentes)';
  const longs = mots.filter(function (m) { return m.length >= 4; });
  const bizarres = longs.filter(function (m) { return !/[aeiouy]/.test(m) || /[^aeiouy]{5,}/.test(m); });
  if (longs.length && bizarres.length / longs.length >= 0.4) return 'charabia (mots qui n\'existent pas)';
  const compte = {};
  let max = 0;
  vraisMots.forEach(function (m) { compte[m] = (compte[m] || 0) + 1; max = Math.max(max, compte[m]); });
  if (vraisMots.length >= 4 && max / vraisMots.length >= 0.5) return 'le même mot répété';
  return '';
}

// Si un élève écrit une adresse e-mail, un numéro de téléphone ou un lien, on le cache avant de l'enregistrer.
function masquerCoordonnees(t) {
  return t.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[e-mail masqué]')
          .replace(/https?:\/\/\S+|www\.\S+/gi, '[lien masqué]')
          .replace(/(\+|\b0)[\d .\/-]{7,}\d/g, '[numéro masqué]');
}

/* ► Pour tester le tri sans rien envoyer : choisis « testerTri » puis ▶ Exécuter. */
function testerTri() {
  ['Un jeu où on doit retrouver les outils de l\'atelier avec un chrono',
   'Ajouter un mode sombre sur le site pour les yeux',
   'le jeu des paires est nul, il faudrait plus de temps',
   'c nul', 'sqdfgh jklmpo azerty', 'lol lol lol lol lol', 't con', 'Mr Van Damme est un connard', 'merdeeee ce site'
  ].forEach(function (t) { console.log((trierIdee(t) || 'GARDÉE') + '  ←  ' + t); });
}

// Colonnes de la « Boîte à idées » : Idée, Statut (Idée), Auteur (Élève), Type (Jeu → Mini-jeu)
function proprietesNotion(type, texte) {
  const p = {
    'Idée': { title: [{ text: { content: texte } }] },
    'Statut': { status: { name: 'Idée' } },
    'Auteur': { select: { name: 'Élève' } }
  };
  const types = { 'Jeu': 'Mini-jeu', 'Amélioration du site': 'Amélioration du site' };
  if (types[type]) p['Type'] = { select: { name: types[type] } };
  return p;
}

function envoyerANotion(type, classe, texte, statut, note) {
  const cle = PropertiesService.getScriptProperties().getProperty('NOTION_TOKEN');
  if (!cle) return false;
  try {
    const rep = UrlFetchApp.fetch('https://api.notion.com/v1/pages', {
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + cle, 'Notion-Version': '2022-06-28' },
      muteHttpExceptions: true,
      payload: JSON.stringify({
        parent: { database_id: NOTION_BASE },
        properties: proprietesNotion(type, texte)
        // (la classe n'est plus envoyée : la Boîte à idées n'a pas de colonne Classe)
      })
    });
    if (rep.getResponseCode() !== 200) console.log('Notion a refusé : ' + rep.getContentText());
    return rep.getResponseCode() === 200;
  } catch (err) {
    console.log('Notion injoignable : ' + err);
    return false;
  }
}

/* ► À lancer UNE fois à la main (bouton ▶ Exécuter) après avoir mis la clé :
     Google demande l'autorisation, puis une idée « Test » apparaît dans Notion. */
function testerNotion() {
  const ok = envoyerANotion('Autre', '1A', 'Test de Mr Van Damme : tu peux supprimer cette ligne.');
  console.log(ok ? 'Ça marche : regarde dans Notion.' : 'Notion a refusé : vérifie la clé et la connexion de la base (voir le journal).');
}

/* ═══════════════════════════════════════════════════════════════
   Totaux du classement, gardés en mémoire (plus rapide, 9/12/2026)
   Avant : chaque TP relisait toute la feuille, à chaque visite.
   Maintenant : la feuille est lue UNE fois, les totaux de tous les TP sont
   gardés en mémoire 6 h et mis à jour à chaque nouvelle partie.
   Si des lignes sont supprimées ou ajoutées à la main dans « Parties »,
   le nombre de lignes change : les totaux sont recalculés tout seuls.
   ═══════════════════════════════════════════════════════════════ */
function totauxEnCache(cache) {
  try { const t = cache.get('totaux'); return t ? JSON.parse(t) : null; } catch (e) { return null; }
}
function rangerTotaux(cache, t) {
  try { cache.put('totaux', JSON.stringify(t), 21600); } catch (e) { cache.remove('totaux'); }
}
function totaux() {
  const cache = CacheService.getScriptCache();
  const sh = feuille();
  const n = sh.getLastRow() - 1;
  const t = totauxEnCache(cache);
  const jour = aujourdhui();
  if (t && t.lignes === n && t.jour === jour) return t;
  const lignes = n > 0 ? sh.getRange(2, 1, n, 5).getValues() : [];   // colonnes Date, TP, Classe, Jeu, Points
  const tps = {}, duJour = {};
  for (let i = 0; i < lignes.length; i++) {
    const tp = String(lignes[i][1]), c = String(lignes[i][2]);
    if (!tpValide(tp) || !c) continue;
    const parTp = (tps[tp] = tps[tp] || {});
    const v = (parTp[c] = parTp[c] || { points: 0, parties: 0 });
    v.points += Number(lignes[i][4]) || 0;
    v.parties += 1;
    const d = lignes[i][0];
    if (d instanceof Date && Utilities.formatDate(d, 'Europe/Brussels', 'yyyy-MM-dd') === jour) duJour[c] = (duJour[c] || 0) + 1;
  }
  const res = { lignes: n, jour: jour, tps: tps, aujourdhui: duJour };
  rangerTotaux(cache, res);
  return res;
}

/* Date du jour à Bruxelles (les parties « d'aujourd'hui » repartent de zéro chaque jour) */
function aujourdhui() { return Utilities.formatDate(new Date(), 'Europe/Brussels', 'yyyy-MM-dd'); }

/* Tous les TP en une seule réponse (accueil : classement général + parties du jour par classe) */
function tous() { const t = totaux(); return { ok: true, tps: t.tps, aujourdhui: t.aujourdhui || {} }; }

function lire(tp) {
  if (!tpValide(tp)) return { ok: false, erreur: 'TP inconnu' };
  return { ok: true, tp: tp, classes: totaux().tps[tp] || {} };
}

/* ═══════════════════════════════════════════════════════════════
   Statistiques des classes (page ma-classe.html, « Le carnet de ma classe »)
   Une seule lecture de l'onglet « Parties », résumée par classe.
   Rien de nouveau n'est enregistré : seulement des totaux par classe.
   ═══════════════════════════════════════════════════════════════ */
function statistiques() {
  const cache = CacheService.getScriptCache();
  const enCache = cache.get('stats');
  if (enCache) return JSON.parse(enCache);

  const lignes = feuille().getDataRange().getValues();
  const classes = {};
  for (let i = 1; i < lignes.length; i++) {
    const l = lignes[i];
    const tp = String(l[1]), c = String(l[2]), jeu = String(l[3]);
    const pts = Number(l[4]) || 0;
    if (!tpValide(tp) || !c) continue;
    const s = classes[c] || (classes[c] = { parties: 0, points: 0, record: 0, parfaites: 0, tp: {}, jeux: {}, semaines: {} });
    s.parties += 1;
    s.points += pts;
    if (pts > s.record && jeu !== 'quiz') s.record = pts;
    if (pts >= 400 && jeu !== 'quiz') s.parfaites += 1;   // badge « Les sans-faute » (Denis 15/12)   // quiz en direct (toute la classe) : pas un record de partie
    const t = s.tp[tp] || (s.tp[tp] = { parties: 0, points: 0 });
    t.parties += 1; t.points += pts;
    const cleJeu = tp + '|' + jeu;
    const j = s.jeux[cleJeu] || (s.jeux[cleJeu] = { parties: 0, points: 0 });
    j.parties += 1; j.points += pts;
    if (l[0] instanceof Date) {
      // Semaine = date du lundi (heure belge)
      const jour = Number(Utilities.formatDate(l[0], 'Europe/Brussels', 'u'));   // 1 = lundi … 7 = dimanche
      const lundi = new Date(l[0].getTime() - (jour - 1) * 86400000);
      const sem = Utilities.formatDate(lundi, 'Europe/Brussels', 'yyyy-MM-dd');
      s.semaines[sem] = (s.semaines[sem] || 0) + 1;
    }
  }
  const res = { ok: true, classes: classes };
  try { cache.put('stats', JSON.stringify(res), 60); } catch (e) {}   // trop gros pour le cache : tant pis
  return res;
}

/* ═══════════════════════════════════════════════════════════════
   Signalements de bugs (bouton « Signaler un bug » de toutes les pages)
   Chaque signalement devient une ligne de l'onglet « Signalements » :
   N° | Date | Classe | Page | Jeu | Écran | Appareil | Genre | Message | Navigateur | Bug (Notion)

   Rien ne part vers Notion ici. C'est Claude qui lit cet onglet, regroupe les
   messages qui parlent du même problème dans la base Notion « 🐞 Bugs répertoriés »,
   puis écrit le nom du bug dans la dernière colonne.

   ► Seul Claude peut LIRE les signalements, avec une clé secrète rangée dans
     ⚙️ Paramètres du projet › Propriétés du script › CLE_LECTURE
     (créée par la fonction creerCleBugs ci-dessous). Jamais écrite ici.
   ═══════════════════════════════════════════════════════════════ */
const GENRES_BUG = ['Un bouton ne marche pas', 'L\'affichage est bizarre', 'Mes points ne comptent pas', 'Autre'];
const APPAREILS_BUG = ['iPad', 'Téléphone', 'Ordinateur', 'Autre'];
const BUG_MAX_CAR = 400;
const BUGS_PAR_CLASSE = 5;      // par tranche de 10 minutes
const BUGS_PAR_JOUR = 60;       // pour tout le site
const COLONNES_BUG = ['N°', 'Date', 'Classe', 'Page', 'Jeu', 'Écran', 'Appareil', 'Genre', 'Message', 'Navigateur', 'Bug (Notion)'];

function feuilleBugs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Signalements');
  if (!sh) {
    sh = ss.insertSheet('Signalements');
    sh.appendRow(COLONNES_BUG);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLONNES_BUG.length).setFontWeight('bold');
  }
  return sh;
}

/* Texte propre, longueur limitée, apostrophe devant pour qu'une « formule »
   tapée par un élève ne s'exécute jamais dans la feuille. */
function texteBug(v, max) {
  const t = String(v || '').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim().slice(0, max);
  return t ? "'" + t : '';
}

function ajouterBug(p) {
  if (p.site) return { ok: true };                       // case piège remplie par un robot : on ignore
  const classe = String(p.classe || '').toUpperCase();
  const genre = String(p.genre || '');
  const appareil = APPAREILS_BUG.indexOf(String(p.appareil)) >= 0 ? String(p.appareil) : 'Autre';
  const message = String(p.message || '').trim();
  if (GENRES_BUG.indexOf(genre) < 0 || (classe && classe !== PROF && CLASSES.indexOf(classe) < 0) || message.length < 5) {
    return { ok: false, erreur: 'refusé' };
  }
  if (!estProf && !atelierOuvert()) return { ok: false, erreur: 'atelier fermé' };
  const cache = CacheService.getScriptCache();
  // Numéro de la partie (envoyé par le site) : si la tablette renvoie la même partie
  // parce que la réponse a tardé, on ne l'écrit pas deux fois.
  const id = String(p.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 24);
  const cleClasse = 'bugs-' + (classe || 'sans-classe');
  const cleJour = 'bugs-jour-' + Utilities.formatDate(new Date(), 'Europe/Brussels', 'yyyy-MM-dd');
  const nClasse = Number(cache.get(cleClasse) || 0);
  const nJour = Number(cache.get(cleJour) || 0);
  if (nClasse >= BUGS_PAR_CLASSE || nJour >= BUGS_PAR_JOUR) return { ok: false, erreur: 'trop de signalements' };
  cache.put(cleClasse, String(nClasse + 1), 600);
  cache.put(cleJour, String(nJour + 1), 21600);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = feuilleBugs();
    const numero = sh.getLastRow();                      // ligne 1 = titres → 1er signalement = n° 1
    sh.appendRow([
      numero, new Date(), classe,
      texteBug(p.page, 60), texteBug(p.jeu, 30), texteBug(p.ecran, 80),
      appareil, genre, texteBug(message, BUG_MAX_CAR), texteBug(p.navigateur, 60), ''
    ]);
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

function cleBugsValide(p) {
  const cle = PropertiesService.getScriptProperties().getProperty('CLE_LECTURE');
  return !!cle && String(p.cle || '') === cle;
}

/* Réservé à Claude → les signalements pas encore triés (ou tous, avec tous: true) */
function lireBugs(p) {
  if (!cleBugsValide(p)) return { ok: false, erreur: 'refusé' };
  const lignes = feuilleBugs().getDataRange().getDisplayValues();
  const res = [];
  for (let i = 1; i < lignes.length; i++) {
    if (!p.tous && lignes[i][10]) continue;
    const o = {};
    COLONNES_BUG.forEach(function (c, j) { o[c] = lignes[i][j]; });
    res.push(o);
  }
  return { ok: true, signalements: res };
}

/* Réservé à Claude. p.groupes = { "nom du bug dans Notion": [n°, n°, …], … } */
function marquerBugs(p) {
  if (!cleBugsValide(p)) return { ok: false, erreur: 'refusé' };
  const sh = feuilleBugs();
  const lignes = sh.getDataRange().getValues();
  let n = 0;
  Object.keys(p.groupes || {}).forEach(function (nom) {
    const numeros = (p.groupes[nom] || []).map(Number);
    for (let i = 1; i < lignes.length; i++) {
      if (numeros.indexOf(Number(lignes[i][0])) >= 0) {
        sh.getRange(i + 1, 11).setValue(texteBug(nom, 120));
        n++;
      }
    }
  });
  return { ok: true, marques: n };
}

/* ► À lancer UNE fois à la main (choisir creerCleBugs puis ▶ Exécuter) :
     crée l'onglet « Signalements » et la clé secrète, affichée dans le journal d'exécution.
     Copier cette clé et la donner à Claude (à personne d'autre). */
function creerCleBugs() {
  const props = PropertiesService.getScriptProperties();
  let cle = props.getProperty('CLE_LECTURE');
  if (!cle) {
    cle = Utilities.getUuid() + Utilities.getUuid();
    props.setProperty('CLE_LECTURE', cle);
  }
  feuilleBugs();
  console.log('Clé de lecture pour Claude : ' + cle);
}
