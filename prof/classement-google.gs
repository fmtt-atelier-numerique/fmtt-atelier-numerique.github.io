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
const EMPREINTE_CODE_PROF = '251cd2d8d9d3d6281a8bf72251a7af1f3c4d323906806474772960f3968a7342';
const MAX_POINTS = 3000;        // une partie ne peut pas rapporter plus (anti-triche)
const MAX_PAR_MINUTE = 40;      // parties maximum par minute et par classe

function doGet(e) {
  const p = (e && e.parameter) || {};
  let res;
  try {
    res = p.action === 'ajouter' ? ajouter(p) : lire(String(p.tp || ''));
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
  const cache = CacheService.getScriptCache();
  const cle = 'rythme-' + classe;
  const n = Number(cache.get(cle) || 0);
  if (n >= MAX_PAR_MINUTE) return { ok: false, erreur: 'trop de parties en une minute' };
  cache.put(cle, String(n + 1), 60);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    feuille().appendRow([new Date(), tp, classe, jeu, points]);
  } finally {
    lock.releaseLock();
  }
  cache.remove('lire-' + tp);
  return lire(tp);
}

function lire(tp) {
  if (!tpValide(tp)) return { ok: false, erreur: 'TP inconnu' };
  const cache = CacheService.getScriptCache();
  const enCache = cache.get('lire-' + tp);
  if (enCache) return JSON.parse(enCache);

  const lignes = feuille().getDataRange().getValues();
  const classes = {};
  for (let i = 1; i < lignes.length; i++) {
    const l = lignes[i];
    if (String(l[1]) !== tp) continue;
    const c = String(l[2]);
    if (!classes[c]) classes[c] = { points: 0, parties: 0 };
    classes[c].points += Number(l[4]) || 0;
    classes[c].parties += 1;
  }
  const res = { ok: true, tp: tp, classes: classes };
  cache.put('lire-' + tp, JSON.stringify(res), 20);
  return res;
}
