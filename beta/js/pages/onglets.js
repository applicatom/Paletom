// Onglets pas encore construits : un titre et un bloc « en construction ».

import { chantier } from '../ui/chantier.js';
import { entete, titreSimple } from '../ui/entete.js';

const simple = (titre, quoi, etape) => ({
  titre,
  rendu(el) {
    el.innerHTML = `
      ${entete(titreSimple(titre))}
      ${chantier(quoi, etape)}
    `;
  },
});

export const classement = simple('Classement', 'Le classement de la ligue', 5);
export const parties = simple('Parties', 'Toutes les parties', 4);
export const profil = simple('Profil', 'Ton profil et tes stats', 6);
