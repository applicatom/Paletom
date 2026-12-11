// Icônes de l'appli (SVG en ligne, couleur = couleur du texte).

const svg = (path, size = 21, width = 1.9) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;

export const icons = {
  accueil: svg('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  classement: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
  parties: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'),
  profil: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  fermer: svg('<path d="M6 6l12 12M18 6 6 18"/>', 16, 2.2),
  retour: svg('<path d="M15 5l-7 7 7 7"/>', 18, 2.2),
  chevron: svg('<path d="M9 6l6 6-6 6"/>', 14, 2.4),
  cloche: svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>', 19),
};
