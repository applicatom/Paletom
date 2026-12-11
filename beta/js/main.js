// Point d'entrée de Paletom (nouvelle version).

import { appliquerTheme } from './theme.js';
import { declarerPage, declarerGarde, demarrer, rafraichir } from './router.js';
import { session, demarrerSession, surChangement } from './session.js';
import accueil from './pages/accueil.js';
import compte from './pages/compte.js';
import connexion from './pages/connexion.js';
import email from './pages/email.js';
import rejoindre, { codeEnAttente, garderCode } from './pages/rejoindre.js';
import apparence, { apparenceChoisie } from './pages/apparence.js';
import rattacher from './pages/rattacher.js';
import bienvenue from './pages/bienvenue.js';
import ligues from './pages/ligues.js';
import { classement, profil } from './pages/onglets.js';
import parties from './pages/parties.js';
import nouvelle from './pages/nouvelle.js';
import score from './pages/score.js';

declarerPage('accueil', accueil);
declarerPage('classement', classement);
declarerPage('parties', parties);
declarerPage('profil', profil);
declarerPage('compte', compte);
declarerPage('connexion', connexion);
declarerPage('email', email);
declarerPage('rejoindre', rejoindre);
declarerPage('rattacher', rattacher);
declarerPage('bienvenue', bienvenue);
declarerPage('ligues', ligues);
declarerPage('apparence', apparence);
declarerPage('nouvelle', nouvelle);
declarerPage('score', score);

const PUBLIQUES = ['connexion', 'email', 'rejoindre'];
const SANS_LIGUE = ['bienvenue', 'rejoindre', 'rattacher', 'compte', 'ligues'];

// Où chacun a le droit d'aller selon qu'il est connecté et qu'il a une ligue.
declarerGarde((nom, params) => {
  // Tout premier lancement sur ce téléphone : choix de l'apparence (on garde le code d'invitation au passage).
  if (!apparenceChoisie()) {
    if (nom === 'rejoindre' && params[0]) garderCode(params[0]);
    return nom === 'apparence' ? null : 'apparence';
  }
  if (nom === 'apparence') return 'accueil';
  if (!session.user) return PUBLIQUES.includes(nom) ? null : 'connexion';
  if (nom === 'connexion' || nom === 'email') {
    if (codeEnAttente()) return 'rejoindre';
    return session.profil?.ligueActive ? 'accueil' : 'bienvenue';
  }
  if (!session.profil?.ligueActive && !SANS_LIGUE.includes(nom)) return 'bienvenue';
  return null;
});

appliquerTheme();

// Garde les fichiers de l'appli à jour (voir sw.js).
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

const debut = performance.now();
await demarrerSession();

// On redessine quand on se connecte / déconnecte ou qu'on change de ligue active.
const cle = s => [s.user?.uid, s.profil?.ligueActive, s.ligue?.id].join('|');
let etat = cle(session);
surChangement(s => {
  const nouvel = cle(s);
  if (nouvel !== etat) { etat = nouvel; rafraichir(); }
});

await demarrer();

// Écran de chargement : visible au moins 600 ms pour ne pas « clignoter ».
const reste = Math.max(0, 600 - (performance.now() - debut));
setTimeout(() => {
  const splash = document.getElementById('splash');
  splash.classList.add('cache');
  splash.addEventListener('transitionend', () => splash.remove(), { once: true });
  setTimeout(() => splash.remove(), 600);
}, reste);
