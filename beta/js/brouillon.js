// La partie en cours de préparation (format, type, joueurs), gardée entre les écrans
// Nouvelle partie → Score final, et réutilisée pour la revanche.

import { FORMATS, typesPour } from './formats.js';

const CLE = 'paletom2_brouillon';

export function lireBrouillon() {
  try { return JSON.parse(sessionStorage.getItem(CLE)); } catch { return null; }
}

export const ecrireBrouillon = b => sessionStorage.setItem(CLE, JSON.stringify(b));
export const effacerBrouillon = () => sessionStorage.removeItem(CLE);

const places = taille => taille.map(n => Array(n).fill(null));

/** Nouveau brouillon : doublette 2 palets, moi en premier joueur. */
export function nouveauBrouillon(monId, format = '2v2') {
  const taille = [...FORMATS[format].taille];
  const equipes = places(taille);
  if (monId) equipes[0][0] = monId;
  return { ligueId: null, format, taille, type: typesPour(format)[0].id, equipes };
}

/** Change le format (ou la taille des équipes en personnalisé) en gardant les joueurs déjà choisis. */
export function changerFormat(b, format, taille = FORMATS[format].taille) {
  const anciens = b.equipes;
  const equipes = places(taille).map((eq, i) => eq.map((_, k) => anciens[i]?.[k] ?? null));
  // Les joueurs qui n'ont plus de place sont replacés dans les cases vides, dans l'ordre.
  const places_libres = [];
  equipes.forEach((eq, i) => eq.forEach((id, k) => { if (!id) places_libres.push([i, k]); }));
  const dejaPlaces = new Set(equipes.flat().filter(Boolean));
  for (const id of anciens.flat().filter(Boolean)) {
    if (dejaPlaces.has(id) || !places_libres.length) continue;
    const [i, k] = places_libres.shift();
    equipes[i][k] = id;
    dejaPlaces.add(id);
  }
  const type = typesPour(format).some(t => t.id === b.type) ? b.type : typesPour(format)[0].id;
  return { ...b, format, taille: [...taille], type, equipes };
}

export const complet = b => b.equipes.every(eq => eq.every(Boolean));
