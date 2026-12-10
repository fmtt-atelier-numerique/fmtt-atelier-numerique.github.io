/* Retour en arrière — commun à tout le site (demande de Denis, 2026-12-09)
   1. Les boutons « Retour » du site (a.retour, a.back) reviennent à la page JUSTE AVANT
      (comme la flèche de Safari), si cette page fait partie du site.
   2. En revenant en arrière (bouton du site, flèche ou geste), la page se remet
      à l'endroit où l'élève avait défilé.
   À charger dans le <head> de chaque page, juste après fermeture.js. */
(function () {
  var CLE = 'fmtt-defil:' + location.pathname + location.search + location.hash;
  var DRAPEAU = 'fmtt-retour';
  var lire = function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  var ecrire = function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} };
  var effacer = function (k) { try { sessionStorage.removeItem(k); } catch (e) {} };

  // ── Arrive-t-on en revenant en arrière ? ──
  var nav = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
  var enArriere = (nav ? nav.type === 'back_forward' : !!(performance.navigation && performance.navigation.type === 2)) || lire(DRAPEAU) === '1';
  effacer(DRAPEAU);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';   // c'est nous qui replaçons la page

  // ── Retenir la position (souvent : sur iPad, une page cachée peut être fermée sans prévenir) ──
  var attente = null;
  function garder() { ecrire(CLE, String(Math.round(window.scrollY))); }
  window.addEventListener('scroll', function () { clearTimeout(attente); attente = setTimeout(garder, 150); }, { passive: true });
  window.addEventListener('pagehide', garder);

  // ── Replacer la page (plusieurs essais : certaines parties se remplissent après le chargement) ──
  var cible = enArriere ? parseInt(lire(CLE), 10) : NaN;
  if (cible > 0) {
    var touche = false;
    var stop = function () { touche = true; };
    ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (t) { window.addEventListener(t, stop, { once: true, passive: true }); });
    var replacer = function () {
      if (touche) return;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, cible);
      document.documentElement.style.scrollBehavior = '';
    };
    document.addEventListener('DOMContentLoaded', replacer);
    window.addEventListener('load', function () { replacer(); setTimeout(replacer, 300); setTimeout(replacer, 900); });
  }

  // Page reprise de la mémoire de Safari (retour très rapide) : on la replace aussi
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    effacer(DRAPEAU);
    var y = parseInt(lire(CLE), 10);
    if (y > 0) window.scrollTo(0, y);
  });

  // ── Page d'avant (dans cet onglet) ──
  // On ne peut pas se fier à document.referrer (le scanner et le manuel ne le transmettent pas) :
  // chaque page note son adresse en partant, et la page suivante la garde comme « page d'avant ».
  var CLE_AVANT = 'fmtt-avant:' + CLE;
  var derniere = lire('fmtt-derniere');
  if (!enArriere && derniere !== location.href) ecrire(CLE_AVANT, derniere || '');
  window.addEventListener('pagehide', function () { ecrire('fmtt-derniere', location.href); });
  function pageDAvant() {
    var a = lire(CLE_AVANT);
    try { return a && history.length > 1 && new URL(a).host === location.host ? new URL(a) : null; } catch (e) { return null; }
  }

  // ── Boutons « Retour » du site : revenir à la page juste avant ──
  document.addEventListener('DOMContentLoaded', function () {
    var avant = pageDAvant();
    if (!avant || avant.pathname === "/" || avant.pathname === "/index.html") return;
    // texte adapté si la page d'avant n'est pas l'accueil (ex. : arrivé par le scanner)
    document.querySelectorAll('a.retour').forEach(function (a) {
      if (/Retour à l’atelier/.test(a.textContent)) a.textContent = '‹ Retour';
    });
  });
  // L'accueil (<body data-accueil>) retient son adresse : les jeux y reviennent au bon endroit
  window.addEventListener('pagehide', function () { if (document.body && document.body.hasAttribute('data-accueil')) ecrire('fmtt-accueil', location.href); });
  function estAccueil(u) { return !!u && (u.href === lire('fmtt-accueil') || u.pathname === '/' || u.pathname === '/index.html'); }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.retour, a.back');
    if (!a) return;
    var avant = pageDAvant();
    // Flèche d'un jeu (a.back) : toujours vers l'accueil, au bon endroit, même si on vient d'ailleurs
    // (une fiche, un autre jeu…) — demande de Denis, 10/12 : jamais revenir sur un test d'entrée.
    if (a.classList.contains('back') && !estAccueil(avant)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      ecrire(DRAPEAU, '1');
      location.href = lire('fmtt-accueil') || a.href;
      return;
    }
    if (!avant) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    ecrire(DRAPEAU, '1');
    history.back();
  }, true);
})();
