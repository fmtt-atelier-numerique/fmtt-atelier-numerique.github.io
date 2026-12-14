/* ═══════════════════════════════════════════════════════════════
   Musique du quiz en direct (demande de Denis, 14/12/2026) : seulement sur l'écran du TABLEAU.
   Musique fabriquée par le navigateur (Web Audio) : aucun fichier, aucun droit d'auteur.
     QuizMusique.jouer()        boucle joyeuse pendant les questions
     QuizMusique.accelerer()    les 5 dernières secondes (tic-tac en plus)
     QuizMusique.arreter()
     QuizMusique.bonne() / QuizMusique.fin()   petits jingles
     QuizMusique.active(oui)    bouton « Musique » (retenu sur l'appareil)
   ═══════════════════════════════════════════════════════════════ */
const QuizMusique = (function () {
  const CLE = 'fmtt-quiz-musique';
  let ctx = null, sortie = null, minuterie = null, pas = 0, prochain = 0, vite = false;
  let actif = true; try { actif = localStorage.getItem(CLE) !== 'non'; } catch (e) {}
  const TEMPO = 112, DOUBLE = 60 / TEMPO / 2;   // durée d'une croche (s)
  // Grille : do - la mineur - fa - sol (4 temps chacun), basse + arpège + petite mélodie
  const ACCORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
  const MELODIE = [72, null, 74, 76, null, 74, 72, null, 69, null, 71, 72, null, 74, null, null,
                   69, null, 72, 74, null, 72, 69, null, 67, null, 69, 71, null, 74, null, null];
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);

  function demarrerAudio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); sortie = ctx.createGain(); sortie.gain.value = 0.22; sortie.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function note(freq, t, duree, type, volume) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + duree);
    o.connect(g); g.connect(sortie); o.start(t); o.stop(t + duree + 0.05);
  }
  function bruit(t, volume) {   // petit « tic » (charleston)
    const n = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'highpass'; f.frequency.value = 6000; g.gain.value = volume;
    s.buffer = n; s.connect(f); f.connect(g); g.connect(sortie); s.start(t);
  }
  function jouerPas(t) {
    const croche = pas % 32, accord = ACCORDS[Math.floor(croche / 8)];
    if (croche % 4 === 0) note(hz(accord[0] - 24), t, DOUBLE * 3.5, 'triangle', 0.55);          // basse
    note(hz(accord[pas % 3] + 12), t, DOUBLE * 0.9, 'square', 0.035);                           // arpège léger
    const m = MELODIE[croche]; if (m) note(hz(m), t, DOUBLE * 1.8, 'triangle', 0.22);          // mélodie
    bruit(t, croche % 2 ? 0.05 : 0.09);
    if (vite && croche % 2 === 0) note(1760, t, 0.05, 'sine', 0.18);                            // tic-tac de la fin
    pas++;
  }
  function boucle() {
    while (prochain < ctx.currentTime + 0.15) { jouerPas(prochain); prochain += vite ? DOUBLE * 0.8 : DOUBLE; }
  }
  function jouer() {
    if (!actif || !demarrerAudio() || minuterie) return;
    vite = false; pas = 0; prochain = ctx.currentTime + 0.05;
    minuterie = setInterval(boucle, 40);
  }
  function arreter() { clearInterval(minuterie); minuterie = null; vite = false; }
  function jingle(notes, ecart) {
    if (!actif || !demarrerAudio()) return;
    const t0 = ctx.currentTime + 0.03;
    notes.forEach((n, i) => { note(hz(n), t0 + i * ecart, 0.5, 'triangle', 0.4); note(hz(n + 12), t0 + i * ecart, 0.3, 'square', 0.04); });
  }
  return {
    jouer, arreter,
    accelerer() { vite = true; },
    bonne() { jingle([72, 76, 79, 84], 0.11); },
    fin() { jingle([67, 72, 76, 79, 76, 79, 84], 0.15); },
    estActive: () => actif,
    active(oui) { actif = oui; try { localStorage.setItem(CLE, oui ? 'oui' : 'non'); } catch (e) {} if (!oui) arreter(); }
  };
})();
