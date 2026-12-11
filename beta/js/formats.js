// Formats et types de partie (mêmes règles que l'appli actuelle).

export const FORMATS = {
  '1v1':   { nom: 'Tête-à-tête', code: '1v1', taille: [1, 1] },
  '1v1v1': { nom: 'Chacun pour soi', code: '1v1v1', taille: [1, 1, 1] },
  '2v2':   { nom: 'Doublette', code: '2v2', taille: [2, 2] },
  '3v3':   { nom: 'Triplette', code: '3v3', taille: [3, 3] },
  perso:   { nom: 'Personnalisé', code: 'Perso', taille: [3, 2] },
};

// Types possibles par format. Le nombre de points se déduit du type.
const NORMALE = { id: 'normale', titre: 'Partie normale', pts: 13 };
const FINALE = { id: 'finale', titre: 'Finale', pts: 15, finale: true };

export function typesPour(format) {
  if (format === '2v2') return [
    { id: '3p', titre: '3 palets par joueur', pts: 13 }, // par défaut : le plus joué
    { id: '2p', titre: '2 palets par joueur', pts: 11 },
    FINALE,
  ];
  if (format === 'perso') return [NORMALE]; // toujours en 13 points
  return [NORMALE, FINALE];
}

export const typeDe = (format, id) => typesPour(format).find(t => t.id === id) || typesPour(format)[0];

/** Sous-titre d'un type : « 11 points », « 15 points · PEP ×1,2 ». */
export const detailType = t => (t.finale ? '15 points · PEP ×1,2' : `${t.pts} points`);

/** Chaque joueur joue pour lui (pas d'équipes à afficher). */
export const individuel = format => format === '1v1' || format === '1v1v1';

/** « Doublette · 2v2 », « Personnalisé · 3 contre 2 ». */
export function libelleFormat(format, taille) {
  if (format === 'perso') return `Personnalisé · ${taille.join(' contre ')}`;
  return `${FORMATS[format].nom} · ${format}`;
}
