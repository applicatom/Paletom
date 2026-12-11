// Onglets pas encore construits : un titre et un bloc « en construction ».

import { chantier } from '../ui/chantier.js';

const simple = (titre, quoi, etape) => ({
  titre,
  rendu(el) {
    el.innerHTML = `
      <header class="entete"><div class="entete-titres"><h1>${titre}</h1></div></header>
      ${chantier(quoi, etape)}
    `;
  },
});

export const classement = simple('Classement', 'Le classement de la ligue', 5);
export const parties = simple('Parties', 'Toutes les parties', 4);
export const profil = simple('Profil', 'Ton profil et tes stats', 6);
