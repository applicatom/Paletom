// Barre de navigation du bas : Accueil, Classement, Parties, Profil.

import { icons } from './icons.js';

const ONGLETS = [
  { nom: 'accueil', label: 'Accueil' },
  { nom: 'classement', label: 'Classement' },
  { nom: 'parties', label: 'Parties' },
  { nom: 'profil', label: 'Profil' },
];

export function dessinerNav(pageActive) {
  const nav = document.getElementById('nav');
  nav.innerHTML = ONGLETS.map(({ nom, label }) =>
    `<a href="#/${nom}"${nom === pageActive ? ' aria-current="page"' : ''}>${icons[nom]}${label}</a>`
  ).join('');
}
