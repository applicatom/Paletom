// En-tête des onglets principaux : titre à gauche, cloche + rond du compte toujours à droite.

import { icons } from './icons.js';
import { echapper } from './outils.js';
import { session, initiales } from '../session.js';

export function entete(titreHtml) {
  return `
    <header class="entete">
      ${titreHtml}
      <span class="rond" aria-label="Notifications (bientôt)" style="opacity:.5">${icons.cloche}</span>
      <a class="rond rond-avatar" href="#/compte" aria-label="Mon compte">${echapper(initiales(session.profil?.prenom))}</a>
    </header>`;
}

export const titreSimple = titre => `<div class="entete-titres"><h1>${echapper(titre)}</h1></div>`;
