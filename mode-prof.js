/* ═══════════════════════════════════════════════════════════════
   Mode prof — commun au site (demande de Denis 9/12/2026)
   Le code prof tapé une fois n'importe où (écran fermé, espace prof, jeux)
   n'est plus redemandé ailleurs sur cet appareil.
   Bouton brun « Outils prof » (vers l'espace prof, 11/12) + bouton rouge « Mode prof · Se déconnecter » : il se place dans l'élément
   <span data-mode-prof></span> de la page, seulement si le mode prof est actif.
   Il efface tout ce que le code a retenu sur l'appareil :
     fmtt-acces-prof (ouverture hors horaires, fermeture.js),
     fmtt-espace-prof (espace prof, jusqu'à minuit),
     fmtt-code-prof (code pour les jeux) et fmtt-classe = MVD.
   ═══════════════════════════════════════════════════════════════ */
const ModeProf = (() => {
  const ID = 'MVD';
  const lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const valide = k => { try { const a = JSON.parse(lire(k)); return !!(a && a.jusqua > Date.now()); } catch (e) { return false; } };
  function actif() {
    return valide('fmtt-acces-prof') || valide('fmtt-espace-prof') || !!lire('fmtt-code-prof') || lire('fmtt-classe') === ID;
  }
  function deconnecter() {
    if (!confirm('Quitter le mode prof sur cet appareil ?\nIl faudra retaper le code pour y revenir.')) return;
    try {
      ['fmtt-acces-prof', 'fmtt-espace-prof', 'fmtt-code-prof'].forEach(k => localStorage.removeItem(k));
      if (lire('fmtt-classe') === ID) localStorage.removeItem('fmtt-classe');
    } catch (e) {}
    location.reload();
  }
  function styles() {
    if (document.getElementById('mp-styles')) return;
    const s = document.createElement('style');
    s.id = 'mp-styles';
    s.textContent = `.btn-deco { font-family: 'Montserrat', sans-serif; font-size: 12px; font-weight: 700; color: #fff; background: #c62828;
      border: 0; border-radius: 999px; padding: 8px 14px; min-height: 36px; cursor: pointer; white-space: nowrap; line-height: 1.2; }
    .btn-deco:hover, .btn-deco:focus-visible { background: #a31f1f; }
    [data-mode-prof] { display: inline-flex; align-items: center; gap: 8px; flex-wrap: nowrap; }
    .btn-outils { font-family: 'Montserrat', sans-serif; font-size: 12px; font-weight: 700; color: #fff; background: #6b4f3b; text-decoration: none;
      border-radius: 999px; padding: 8px 14px; min-height: 36px; display: inline-flex; align-items: center; white-space: nowrap; line-height: 1.2; }
    .btn-outils:hover, .btn-outils:focus-visible { background: #553e2e; }`;
    document.head.appendChild(s);
  }
  function placer() {
    if (!actif()) return;
    styles();
    document.querySelectorAll('[data-mode-prof]').forEach(zone => {
      if (zone.querySelector('.btn-deco')) return;
      // « Outils prof » (demande de Denis, 11/12) : mène à l'espace prof, sauf si on y est déjà
      if (!/espace-prof\.html$/.test(location.pathname)) {
        const o = document.createElement('a');
        o.className = 'btn-outils'; o.href = 'espace-prof.html'; o.textContent = 'Outils prof';
        zone.appendChild(o);
      }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn-deco'; b.textContent = 'Mode prof · Se déconnecter';
      b.onclick = deconnecter;
      zone.appendChild(b);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', placer); else placer();
  return { actif, deconnecter, placer };
})();
