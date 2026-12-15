/* ═══════════════════════════════════════════════════════════════
   Mode prof — commun au site (demande de Denis 9/12/2026)
   Le code prof tapé une fois n'importe où (écran fermé, espace prof, jeux)
   n'est plus redemandé ailleurs sur cet appareil.
   Un seul bouton rouge « Mode prof ▾ » (14/12) qui ouvre un menu : les outils prof (15/12 : Affiche, Installer, PDF, Quiz, Statistiques) + « Se déconnecter ». Il se place dans l'élément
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
  // Outils prof proposés dans le menu (les 3 premiers s'ouvrent dans l'espace prof, à la bonne partie)
  const OUTILS = [
    ['espace-prof.html#affiche', 'Affiche des étapes'],
    ['espace-prof.html#installer', 'Installer le site'],
    ['espace-prof.html#pdfs', 'PDF du manuel'],
    ['quiz-tableau.html', 'Quiz en direct'],
    ['ma-classe.html?stats#tout', 'Statistiques']
  ];
  // Un seul bouton « Prof » qui ouvre un petit menu (Denis 14/12 : les deux boutons rendaient la barre trop large)
  function styles() {
    if (document.getElementById('mp-styles')) return;
    const s = document.createElement('style');
    s.id = 'mp-styles';
    s.textContent = `[data-mode-prof] { position: relative; display: inline-flex; align-items: center; }
    .btn-prof { font-family: 'Montserrat', sans-serif; font-size: 12px; font-weight: 700; color: #fff; background: #c62828;
      border: 0; border-radius: 999px; padding: 8px 14px; min-height: 36px; cursor: pointer; white-space: nowrap; line-height: 1.2; }
    .btn-prof:hover, .btn-prof:focus-visible { background: #a31f1f; }
    .menu-prof { position: absolute; top: calc(100% + 6px); left: 0; z-index: 1000; background: #fff; border: 2px solid #cfc1b9; border-radius: 14px;
      box-shadow: 0 8px 24px rgba(60,40,25,.18); padding: 6px; display: flex; flex-direction: column; gap: 4px; min-width: 190px; }
    .menu-prof[hidden] { display: none; }
    .menu-prof a, .menu-prof button { font-family: 'Montserrat', sans-serif; font-size: 14px; font-weight: 700; text-align: left; text-decoration: none;
      border: 0; background: none; border-radius: 10px; padding: 11px 12px; cursor: pointer; color: #6b4f3b; white-space: nowrap; }
    .menu-prof a:hover, .menu-prof button:hover { background: #f8f4f2; }
    .menu-prof .btn-deco { color: #c62828; }
    .menu-prof .sep-prof { height: 2px; background: #f0eae6; margin: 2px 6px; }`;
    document.head.appendChild(s);
  }
  function placer() {
    if (!actif()) return;
    styles();
    document.querySelectorAll('[data-mode-prof]').forEach(zone => {
      if (zone.querySelector('.btn-prof')) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn-prof'; b.textContent = 'Mode prof ▾'; b.setAttribute('aria-expanded', 'false');
      const m = document.createElement('div'); m.className = 'menu-prof'; m.hidden = true;
      // Les outils prof directement dans le menu (Denis 15/12 : un clic de moins)
      OUTILS.forEach(([href, nom]) => { const o = document.createElement('a'); o.href = href; o.textContent = nom; m.appendChild(o); });
      const sep = document.createElement('span'); sep.className = 'sep-prof'; m.appendChild(sep);
      const d = document.createElement('button'); d.type = 'button'; d.className = 'btn-deco'; d.textContent = 'Se déconnecter';
      d.onclick = deconnecter; m.appendChild(d);
      b.onclick = e => { e.stopPropagation(); m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); };
      document.addEventListener('click', e => { if (!zone.contains(e.target)) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
      zone.appendChild(b); zone.appendChild(m);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', placer); else placer();
  return { actif, deconnecter, placer };
})();
