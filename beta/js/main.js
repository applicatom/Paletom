// Point d'entrée de Paletom (nouvelle version).

import { appliquerTheme } from './theme.js';
import { declarerPage, demarrer } from './router.js';
import accueil from './pages/accueil.js';
import compte from './pages/compte.js';
import { classement, parties, profil } from './pages/onglets.js';

declarerPage('accueil', accueil);
declarerPage('classement', classement);
declarerPage('parties', parties);
declarerPage('profil', profil);
declarerPage('compte', compte);

appliquerTheme();

const debut = performance.now();
await demarrer();

// Écran de chargement : visible au moins 600 ms pour ne pas « clignoter ».
const reste = Math.max(0, 600 - (performance.now() - debut));
setTimeout(() => {
  const splash = document.getElementById('splash');
  splash.classList.add('cache');
  splash.addEventListener('transitionend', () => splash.remove(), { once: true });
  setTimeout(() => splash.remove(), 600);
}, reste);
