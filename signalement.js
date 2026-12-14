/* ═══════════════════════════════════════════════════════════════
   Bouton « Signaler un bug » — commun à tout le site

   Le bouton se place tout seul :
   - dans l'en-tête des pages de jeux (à côté du QR et du « ? ») ;
   - en bas de l'accueil (pied de page).
   Le signalement part dans la feuille Google du classement (onglet « Signalements »)
   (script : prof/classement-google.gs). Claude les trie ensuite dans Notion.
   Envoyé : genre de problème, message, page, jeu, appareil, classe choisie.
   Jamais de nom d'élève.

   Aussi : fenêtre « Proposer une idée » (Signalement.idee(), bouton de l'accueil,
   Denis 14/12) : même style, même envoi que l'ancienne page idees.html (action « idee »).

   ═══════════════════════════════════════════════════════════════ */
/* L'adresse est celle du classement (CLASSEMENT_URL, dans classement.js) :
   les signalements vont dans l'onglet « Signalements » de la même feuille Google. */
const SIGNALEMENT_URL = (typeof CLASSEMENT_URL === 'string') ? CLASSEMENT_URL : '';

(() => {
  const GENRES = ['Un bouton ne marche pas', "L'affichage est bizarre", 'Mes points ne comptent pas', 'Autre'];
  const MAX_CAR = 400;
  const CLE_ATTENTE = 'fmtt-bug-dernier';
  const ATTENTE_MS = 60 * 1000;                 // 1 signalement par minute et par appareil
  const ICONE = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-5px;"><path d="M8 2l1.9 1.9M16 2l-1.9 1.9"/><path d="M9 7.1V6a3 3 0 0 1 6 0v1.1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z"/><path d="M12 20v-9M6 13H2M22 13h-4M3 21c0-2.1 1.7-3.9 3.8-4M21 21c0-2.1-1.7-3.9-3.8-4M3 5c0 2.1 1.6 3.8 3.5 4M21 5c0 2.1-1.6 3.8-3.5 4"/></svg>`;

  function appareil() {
    const ua = navigator.userAgent;
    const tactile = navigator.maxTouchPoints > 1;
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && tactile)) return 'iPad';
    if (/iPhone|Android.*Mobile|Mobile/.test(ua)) return 'Téléphone';
    if (/Android/.test(ua)) return 'iPad';      // tablette Android : rangée avec les tablettes
    if (/Windows|Macintosh|Linux|CrOS/.test(ua)) return 'Ordinateur';
    return 'Autre';
  }
  function navigateur() {
    const ua = navigator.userAgent;
    const m = ua.match(/(Edg|CriOS|FxiOS|Firefox|Chrome)\/(\d+)/) || ua.match(/Version\/(\d+).*Safari/);
    if (!m) return 'Inconnu';
    if (m.length === 2) return 'Safari ' + m[1];
    return ({ Edg: 'Edge', CriOS: 'Chrome', FxiOS: 'Firefox' }[m[1]] || m[1]) + ' ' + m[2];
  }
  function infos() {
    const page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
    const titre = document.querySelector('main h2, main h3, .modal.open h2');
    let classe = '';
    try { classe = localStorage.getItem('fmtt-classe') || ''; } catch (e) {}
    return {
      page,
      jeu: location.hash.replace('#', '').slice(0, 30),
      ecran: titre ? titre.textContent.trim().replace(/\s+/g, ' ').slice(0, 80) : '',
      appareil: appareil(),
      navigateur: navigateur(),
      classe
    };
  }

  function styles() {
    if (document.getElementById('bug-styles')) return;
    const s = document.createElement('style');
    s.id = 'bug-styles';
    s.textContent = `
      .bug-pied { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; margin-top: 10px; padding: 8px 16px;
        border-radius: 99px; border: 1px solid #cfc1b9; background: #fff; color: #6b4f3b; cursor: pointer;
        font: 600 14px Montserrat, sans-serif; -webkit-tap-highlight-color: transparent; }
      .bug-fond { position: fixed; inset: 0; background: rgba(20,20,30,0.45); z-index: 80; display: flex;
        align-items: center; justify-content: center; padding: 1rem; overflow-y: auto; }
      .bug-boite { background: #f8f4f2; border-radius: 22px; max-width: 480px; width: 100%; padding: 1.5rem; position: relative;
        font-family: 'Open Sans', sans-serif; color: #000; font-size: 15px; line-height: 1.5; text-align: left;
        text-transform: none; letter-spacing: 0; font-weight: 400; margin: auto; }
      .bug-boite h2 { font-family: Montserrat, sans-serif; font-weight: 700; font-size: 24px; margin: 0 44px 6px 0; color: #000; }
      .bug-boite .bug-intro { margin: 0 0 4px; }
      .bug-boite label { display: block; font-family: Montserrat, sans-serif; font-weight: 600; font-size: 14px; margin: 14px 0 6px; }
      .bug-genres { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .bug-genres button { min-height: 48px; padding: 8px 10px; border-radius: 12px; border: 1px solid #cfc1b9; background: #fff;
        font: 600 13px Montserrat, sans-serif; color: #000; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      .bug-genres.idee-types { grid-template-columns: 1fr 1fr 1fr; }
      .bug-genres button.actif { background: #6b4f3b; border-color: #6b4f3b; color: #fff; }
      .bug-boite textarea { width: 100%; min-height: 110px; resize: vertical; display: block; box-sizing: border-box;
        padding: 10px 12px; border-radius: 12px; border: 1px solid #cfc1b9; background: #fff; font: 16px 'Open Sans', sans-serif; }
      .bug-boite textarea:focus { outline: none; border-color: #6b4f3b; }
      .bug-compte { text-align: right; font-size: 12px; color: #6f625a; margin-top: 4px; }
      .bug-attention { font-size: 13px; color: #6f625a; margin: 6px 0 0; }
      .bug-attention b { color: #000; }
      .bug-auto { font-size: 12px; color: #6f625a; background: #f0eae6; border-radius: 10px; padding: 8px 10px; margin-top: 12px; }
      .bug-piege { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
      .bug-envoyer { margin-top: 14px; width: 100%; min-height: 50px; border: 0; border-radius: 99px; background: #4ea62e; color: #fff;
        font: 700 16px Montserrat, sans-serif; cursor: pointer; }
      .bug-envoyer:disabled { opacity: .45; cursor: default; }
      .bug-message { margin-top: 12px; font-family: Montserrat, sans-serif; font-size: 15px; font-weight: 600; }
      .bug-message.ok { color: #2f7d1a; }
      .bug-message.erreur { color: #b3261e; }
      .bug-fermer { position: absolute; top: 10px; right: 10px; width: 44px; height: 44px; border-radius: 50%; border: none;
        background: #f0eae6; font-size: 16px; cursor: pointer; color: #000; }
    `;
    document.head.appendChild(s);
  }

  function ouvrir() {
    styles();
    const i = infos();
    const fond = document.createElement('div');
    fond.className = 'bug-fond';
    fond.innerHTML = `
      <form class="bug-boite" role="dialog" aria-label="Signaler un bug" autocomplete="off">
        <button type="button" class="bug-fermer" aria-label="Fermer">✕</button>
        <h2>Signaler un bug</h2>
        <p class="bug-intro">Quelque chose ne marche pas ? <b>Explique-le</b> : Mr. Van Damme le corrigera.</p>
        <label>Le problème, c'est que…</label>
        <div class="bug-genres">${GENRES.map(g => `<button type="button" data-genre="${g}">${g}</button>`).join('')}</div>
        <label for="bug-texte">Ce qui s'est passé</label>
        <textarea id="bug-texte" maxlength="${MAX_CAR}" placeholder="Qu'est-ce que tu faisais ? Qu'est-ce qui s'est passé ?"></textarea>
        <div class="bug-compte"><span class="bug-nb">0</span> / ${MAX_CAR}</div>
        <p class="bug-attention"><b>N'écris pas ton nom</b>, ni celui d'un camarade.</p>
        <div class="bug-auto">Envoyé aussi : la page${i.jeu ? ', le jeu' : ''}, ton appareil (${i.appareil})${i.classe ? ' et ta classe' : ''}.</div>
        <div class="bug-piege" aria-hidden="true"><input type="text" tabindex="-1" class="bug-site"></div>
        <button type="submit" class="bug-envoyer" disabled>Envoyer</button>
        <div class="bug-message" role="status"></div>
      </form>`;
    document.body.appendChild(fond);

    const form = fond.querySelector('form');
    const texte = form.querySelector('textarea');
    const bouton = form.querySelector('.bug-envoyer');
    const message = form.querySelector('.bug-message');
    let genre = '';

    const fermer = () => fond.remove();
    fond.addEventListener('click', e => { if (e.target === fond) fermer(); });
    form.querySelector('.bug-fermer').onclick = fermer;
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { fermer(); document.removeEventListener('keydown', esc); }
    });

    function verifier() {
      form.querySelector('.bug-nb').textContent = texte.value.length;
      bouton.disabled = !(genre && texte.value.trim().length >= 5);
    }
    form.querySelectorAll('.bug-genres button').forEach(b => b.onclick = () => {
      genre = b.dataset.genre;
      form.querySelectorAll('.bug-genres button').forEach(x => x.classList.toggle('actif', x === b));
      verifier();
    });
    texte.addEventListener('input', verifier);

    function afficher(t, ok) { message.textContent = t; message.className = 'bug-message ' + (ok ? 'ok' : 'erreur'); }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (bouton.disabled) return;
      let derniere = 0;
      try { derniere = Number(localStorage.getItem(CLE_ATTENTE)) || 0; } catch (err) {}
      if (Date.now() - derniere < ATTENTE_MS) { afficher('Attends une minute avant d\'envoyer un autre signalement.', false); return; }

      const envoi = Object.assign(infos(), { action: 'bug', genre, message: texte.value.trim(), site: form.querySelector('.bug-site').value });
      bouton.disabled = true;

      if (!SIGNALEMENT_URL.trim()) {                       // mode essai : rien ne part
        console.log('[Mode essai] Signalement qui serait envoyé :', envoi);
        afficher('Mode essai : rien n\'a été envoyé (voir la console).', true);
        verifier();
        return;
      }

      afficher('Envoi en cours…', true);
      const ctrl = new AbortController();
      const minuterie = setTimeout(() => ctrl.abort(), 30000);   // le script Google peut être lent à démarrer
      try {
        const rep = await fetch(SIGNALEMENT_URL.trim(), { method: 'POST', signal: ctrl.signal, body: JSON.stringify(envoi) });
        const json = await rep.json();
        if (!json.ok) throw new Error(json.erreur || 'refusé');
        try { localStorage.setItem(CLE_ATTENTE, String(Date.now())); } catch (err) {}
        texte.value = '';
        afficher('Merci ! Ton signalement est bien arrivé chez Mr. Van Damme.', true);
        setTimeout(fermer, 2500);
      } catch (err) {
        afficher(/trop/.test(err.message) ? 'Ta classe a déjà envoyé beaucoup de signalements. Réessaie plus tard.'
                                          : 'Oups, le signalement n\'est pas parti. Vérifie ta connexion et réessaie.', false);
      } finally {
        clearTimeout(minuterie);
        verifier();
      }
    });
    setTimeout(() => form.querySelector('.bug-genres button').focus(), 50);
  }

  /* ── Fenêtre « Proposer une idée » : l'idée part vers le script Google (action « idee »),
        qui la trie puis la range dans Notion. Seuls le type et le texte sont envoyés. ── */
  function ouvrirIdee() {
    styles();
    const TYPES = ['Jeu', 'Amélioration du site', 'Autre'];
    const NOMS = { 'Amélioration du site': "Améliorer l'app" };
    const MAX = 300, MIN_CAR = 15, MIN_MOTS = 3;
    const CLE = 'fmtt-idee-envoyee';
    const fond = document.createElement('div');
    fond.className = 'bug-fond';
    fond.innerHTML = `
      <form class="bug-boite" role="dialog" aria-label="Proposer une idée" autocomplete="off">
        <button type="button" class="bug-fermer" aria-label="Fermer">✕</button>
        <h2>Une idée ?</h2>
        <p class="bug-intro">Une idée de jeu, ou pour améliorer l'app ? <b>Propose-la</b> : Mr. Van Damme lit toutes les idées sérieuses.</p>
        <label>C'est une idée de…</label>
        <div class="bug-genres idee-types">${TYPES.map(t => `<button type="button" data-type="${t}">${NOMS[t] || t}</button>`).join('')}</div>
        <label for="idee-texte">Ton idée</label>
        <textarea id="idee-texte" maxlength="${MAX}" placeholder="Explique ton idée en une ou deux phrases."></textarea>
        <div class="bug-compte"><span class="idee-conseil" style="float:left"></span><span class="bug-nb">0</span> / ${MAX}</div>
        <p class="bug-attention"><b>N'écris pas ton nom</b>, ni celui d'un camarade.</p>
        <div class="bug-piege" aria-hidden="true"><input type="text" tabindex="-1" class="bug-site"></div>
        <button type="submit" class="bug-envoyer" disabled>Envoyer mon idée</button>
        <div class="bug-message" role="status"></div>
      </form>`;
    document.body.appendChild(fond);

    const form = fond.querySelector('form');
    const texte = form.querySelector('textarea');
    const bouton = form.querySelector('.bug-envoyer');
    const message = form.querySelector('.bug-message');
    const conseil = form.querySelector('.idee-conseil');
    let type = '';

    const fermer = () => fond.remove();
    fond.addEventListener('click', e => { if (e.target === fond) fermer(); });
    form.querySelector('.bug-fermer').onclick = fermer;
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { fermer(); document.removeEventListener('keydown', esc); }
    });

    const nbMots = t => (t.match(/[a-zA-ZÀ-ÿ]{2,}/g) || []).length;
    function verifier() {
      const t = texte.value.trim();
      form.querySelector('.bug-nb').textContent = texte.value.length;
      const assez = t.length >= MIN_CAR && nbMots(t) >= MIN_MOTS;
      conseil.textContent = t && !assez ? 'Explique un peu plus.' : '';
      bouton.disabled = !(type && assez);
    }
    form.querySelectorAll('.idee-types button').forEach(b => b.onclick = () => {
      type = b.dataset.type;
      form.querySelectorAll('.idee-types button').forEach(x => x.classList.toggle('actif', x === b));
      verifier();
    });
    texte.addEventListener('input', verifier);

    function afficher(t, ok) { message.textContent = t; message.className = 'bug-message ' + (ok ? 'ok' : 'erreur'); }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (bouton.disabled) return;
      let derniere = 0;
      try { derniere = Number(localStorage.getItem(CLE)) || 0; } catch (err) {}
      if (Date.now() - derniere < ATTENTE_MS) { afficher('Attends une minute avant d\'envoyer une autre idée.', false); return; }

      const envoi = { action: 'idee', type, texte: texte.value.trim(), site: form.querySelector('.bug-site').value };
      bouton.disabled = true;
      if (!SIGNALEMENT_URL.trim()) {                       // mode essai : rien ne part
        console.log('[Mode essai] Idée qui serait envoyée :', envoi);
        afficher('Mode essai : rien n\'a été envoyé (voir la console).', true);
        verifier();
        return;
      }
      afficher('Envoi en cours…', true);
      const ctrl = new AbortController();
      const minuterie = setTimeout(() => ctrl.abort(), 30000);
      try {
        const rep = await fetch(SIGNALEMENT_URL.trim(), { method: 'POST', signal: ctrl.signal, body: JSON.stringify(envoi) });
        const json = await rep.json();
        if (!json.ok) throw new Error(json.erreur || 'refusé');
        try { localStorage.setItem(CLE, String(Date.now())); } catch (err) {}
        texte.value = '';
        afficher('Merci ! Ton idée est bien arrivée chez Mr. Van Damme.', true);
        setTimeout(fermer, 2500);
      } catch (err) {
        afficher(/trop/.test(err.message) ? 'Beaucoup d\'idées sont arrivées en même temps. Réessaie dans quelques minutes.'
                                          : 'Oups, l\'idée n\'est pas partie. Vérifie ta connexion et réessaie.', false);
      } finally {
        clearTimeout(minuterie);
        verifier();
      }
    });
    setTimeout(() => form.querySelector('.idee-types button').focus(), 50);
  }

  function placerBouton() {
    styles();
    const aide = document.querySelector('header .help-btn:last-of-type');
    if (aide) {
      const b = document.createElement('button');
      b.className = 'help-btn bug-btn';
      b.setAttribute('aria-label', 'Signaler un bug');
      b.title = 'Signaler un bug';
      b.innerHTML = ICONE;
      b.onclick = ouvrir;
      aide.parentNode.insertBefore(b, aide);
      return;
    }
    const pied = document.querySelector('footer');
    if (pied) {
      const b = document.createElement('button');
      b.className = 'bug-pied';
      b.type = 'button';
      b.innerHTML = ICONE + 'Signaler un bug';
      b.onclick = ouvrir;
      pied.appendChild(document.createElement('br'));
      pied.appendChild(b);
    }
  }

  window.Signalement = { ouvrir, idee: ouvrirIdee };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', placerBouton);
  else placerBouton();
})();
