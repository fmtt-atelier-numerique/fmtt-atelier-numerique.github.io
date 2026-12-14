/* ═══════════════════════════════════════════════════════════════
   Quiz de la classe en direct — liaison entre le tableau (prof) et les iPad (élèves)
   Demande de Denis (14/12/2026) : quiz façon Kahoot, mais COOPÉRATIF et ANONYME.
   Aucune donnée personnelle : chaque iPad reçoit un numéro au hasard (connexion anonyme),
   et n'envoie que le numéro de sa réponse (0 à 3).

   ► Pour activer le direct, colle ci-dessous le bloc « firebaseConfig » du projet Firebase
     (console.firebase.google.com › Paramètres du projet › Vos applications). Ce n'est pas un secret.
     Tant que FIREBASE_CONFIG est vide : MODE ESSAI, le direct ne marche qu'entre les onglets
     d'un même navigateur (pour tester sur un seul ordinateur).
   ► Règles de sécurité Firestore : voir prof/regles-firestore.txt (à coller dans la console Firebase).
   ═══════════════════════════════════════════════════════════════ */
const FIREBASE_CONFIG = {        // projet Firebase « FMTT-QUIZ » de Mr. Van Damme (14/12/2026)
  apiKey: 'AIzaSyD9twqTiZwk31g9VG8ipjuOcfRFivNQEPo',
  authDomain: 'fmtt-quiz.firebaseapp.com',
  projectId: 'fmtt-quiz',
  storageBucket: 'fmtt-quiz.firebasestorage.app',
  messagingSenderId: '45032475743',
  appId: '1:45032475743:web:c07227180961fd3cc19fea'
};

const Direct = (function () {
  const essai = !FIREBASE_CONFIG || /[?&]essai\b/.test(location.search);
  const mode = essai ? 'essai' : 'firebase';

  /* ─────────── Mode essai : localStorage + événement « storage » entre onglets ─────────── */
  function backendEssai() {
    const P = 'fmtt-quiz-essai:';
    let uid = sessionStorage.getItem(P + 'uid');
    if (!uid) { uid = 'e' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem(P + 'uid', uid); }
    const lire = k => { try { return JSON.parse(localStorage.getItem(P + k)); } catch (e) { return null; } };
    const ecouteurs = [];
    const ecrire = (k, v) => { localStorage.setItem(P + k, JSON.stringify(v)); ecouteurs.forEach(e => e.k === k && e.cb(v)); };
    window.addEventListener('storage', ev => {
      if (!ev.key || ev.key.indexOf(P) !== 0) return;
      const k = ev.key.slice(P.length), v = lire(k);
      ecouteurs.forEach(e => e.k === k && e.cb(v));
    });
    const ecouter = (k, cb) => { const e = { k, cb }; ecouteurs.push(e); setTimeout(() => cb(lire(k)), 0);
      return () => { const i = ecouteurs.indexOf(e); if (i >= 0) ecouteurs.splice(i, 1); }; };
    return {
      pret: async () => uid,
      creer: async (code, data) => { if (lire('partie:' + code)) return false; ecrire('partie:' + code, Object.assign({}, data, { prof: uid })); return true; },
      maj: async (code, data) => ecrire('partie:' + code, Object.assign(lire('partie:' + code) || {}, data)),
      existe: async code => !!lire('partie:' + code),
      ecouterPartie: (code, cb) => ecouter('partie:' + code, cb),
      rejoindre: async code => { const j = lire('joueurs:' + code) || {}; j[uid] = Date.now(); ecrire('joueurs:' + code, j); },
      ecouterJoueurs: (code, cb) => ecouter('joueurs:' + code, j => cb(Object.keys(j || {}).length)),
      repondre: async (code, n, choix) => { const k = 'rep:' + code + ':' + n, r = lire(k) || {}; if (uid in r) return; r[uid] = choix; ecrire(k, r); },
      ecouterReponses: (code, n, cb) => ecouter('rep:' + code + ':' + n, r => cb(Object.entries(r || {}).map(([uid, choix]) => ({ uid, choix }))))
    };
  }

  /* ─────────── Firebase : Firestore + connexion anonyme ───────────
     parties/{code}                     : l'état de la partie (écrit par le tableau seulement)
     parties/{code}/joueurs/{uid}       : un iPad qui a rejoint (aucun nom)
     parties/{code}/reponses/{uid}_{n}  : la réponse d'un iPad à la question n                */
  function backendFirebase() {
    const F = window.FirebaseQuiz;
    const app = F.initializeApp(FIREBASE_CONFIG);
    const auth = F.getAuth(app), db = F.getFirestore(app);
    let uid = null;
    const connexion = new Promise((ok, ko) => {
      F.onAuthStateChanged(auth, u => { if (u) { uid = u.uid; ok(uid); } });
      F.signInAnonymously(auth).catch(ko);
    });
    const partie = code => F.doc(db, 'parties', code);
    return {
      pret: () => connexion,
      creer: async (code, data) => {
        try { if ((await F.getDoc(partie(code))).exists()) return false; } catch (e) { /* lecture refusée : la partie existe */ return false; }
        await F.setDoc(partie(code), Object.assign({}, data, { prof: uid, cree: F.serverTimestamp() }));
        return true;
      },
      maj: (code, data) => F.updateDoc(partie(code), data),
      existe: async code => (await F.getDoc(partie(code))).exists(),
      ecouterPartie: (code, cb) => F.onSnapshot(partie(code), s => cb(s.exists() ? s.data() : null), () => cb(null)),
      rejoindre: code => F.setDoc(F.doc(db, 'parties', code, 'joueurs', uid), { t: F.serverTimestamp() }),
      ecouterJoueurs: (code, cb) => F.onSnapshot(F.collection(db, 'parties', code, 'joueurs'), s => cb(s.size)),
      // choix = 1 si l'iPad a bien répondu à SA question, 0 sinon (une question différente par iPad, 14/12)
      repondre: (code, n, choix) => F.setDoc(F.doc(db, 'parties', code, 'reponses', uid + '_' + n), { n, choix }),
      ecouterReponses: (code, n, cb) => F.onSnapshot(F.query(F.collection(db, 'parties', code, 'reponses'), F.where('n', '==', n)),
        s => cb(s.docs.map(d => ({ uid: d.id.split('_')[0], choix: d.data().choix }))))
    };
  }

  const b = essai ? backendEssai() : backendFirebase();
  return Object.assign({ mode }, b);
})();

/* Barème coopératif (Denis, 14/12) : 15 questions, 5 points par bonne réponse d'un élève (10 quand il y avait 10 questions),
   + 25 points de bonus d'équipe quand au moins 80 % des iPad connectés ont trouvé. Plafond : 3000 (script Google). */
const QuizBareme = {
  PAR_BONNE: 5, BONUS: 25, SEUIL: 0.8, MAX: 3000, NB_QUESTIONS: 15, RESERVE: 40, DUREE: 20,
  points(bonnes, joueurs) {
    const bonus = joueurs > 0 && bonnes / joueurs >= this.SEUIL ? this.BONUS : 0;
    return { points: bonnes * this.PAR_BONNE + bonus, bonus: bonus > 0 };
  }
};
