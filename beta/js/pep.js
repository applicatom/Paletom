// Calcul du PEP (Palet Evolutive Points).
// Formules reprises À L'IDENTIQUE de l'appli actuelle (index.html : PEP_TABLE, pepCoeffScore,
// pepCoeffFormat, calculerPEP_1v1 / _1v1v1 / _equipe). Le nouvel algo viendra après la séance dédiée.

export const PEP_DEPART = 1000;
const MIN = 0, MAX = 2000;

// points[niveau du gagnant][niveau du perdant] — niveaux : 0 Rudy Gobert, 1 Rookie, 2 Confirmé, 3 All-Star, 4 Legend
const TABLE = [
  [25, 30, 35, 40, 45],
  [20, 25, 30, 35, 40],
  [15, 20, 25, 30, 35],
  [10, 15, 20, 25, 30],
  [ 5, 10, 15, 20, 25],
];

export function niveau(pep) {
  if (pep < 850) return 0;
  if (pep < 950) return 1;
  if (pep < 1050) return 2;
  if (pep < 1150) return 3;
  return 4;
}

function coeffScore(ecart, maxPts) {
  if (ecart === maxPts) return 1.5; // 13-0
  const ratio = ecart / maxPts;
  if (ratio <= 0.25) return 0.85;
  if (ratio <= 0.50) return 0.95;
  if (ratio <= 0.75) return 1.0;
  return 1.05;
}

// Format personnalisé (ex. 3 contre 2) : provisoire, traité comme une doublette. À revoir à la séance algo.
const COEFF_FORMAT = { '1v1': 1, '1v1v1': 1, '2v2': 0.8, '3v3': 0.6, perso: 0.8 };

/** Champ de PEP utilisé pour un format (le format perso ne compte que dans le Général). */
export const champPep = format => (format === 'perso' ? 'general' : format);

export const pepDe = (joueur, champ) => joueur?.pep?.[champ] ?? PEP_DEPART;
export const borner = v => Math.max(MIN, Math.min(MAX, v));

/**
 * Calcule les variations de PEP d'une partie.
 * partie : { format, maxPts, equipes: [{ joueurs: [id], score }], gagnante }
 * joueurs : { [id]: { pep: {...} } }
 * Renvoie { [id]: delta }.
 */
export function calculerDeltas(partie, joueurs) {
  const { format, maxPts, equipes, gagnante } = partie;
  const champ = champPep(format);
  const coeff = COEFF_FORMAT[format] ?? 1;
  const finale = maxPts === 15 ? 1.2 : 1;
  const moyenne = eq => eq.joueurs.reduce((s, id) => s + pepDe(joueurs[id], champ), 0) / eq.joueurs.length;
  const deltas = {};
  const G = equipes[gagnante];

  if (format === '1v1v1') {
    // Gagnant : moyenne de ce qu'il prend à chaque adversaire. Chaque perdant perd ce que le gagnant lui prend.
    const perdantes = equipes.filter((_, i) => i !== gagnante);
    let total = 0;
    for (const P of perdantes) {
      const pts = TABLE[niveau(moyenne(G))][niveau(moyenne(P))] * coeffScore(Math.abs(G.score - P.score), maxPts) * coeff;
      total += pts;
      P.joueurs.forEach(id => { deltas[id] = -Math.round(pts * finale); });
    }
    G.joueurs.forEach(id => { deltas[id] = Math.round(total / perdantes.length * finale); });
    return deltas;
  }

  // 1v1, 2v2, 3v3, perso : deux équipes, moyenne du PEP de chaque équipe, échange symétrique.
  const P = equipes[1 - gagnante];
  const pts = Math.round(TABLE[niveau(moyenne(G))][niveau(moyenne(P))] * coeffScore(Math.abs(G.score - P.score), maxPts) * coeff * finale);
  G.joueurs.forEach(id => { deltas[id] = pts; });
  P.joueurs.forEach(id => { deltas[id] = -pts; });
  return deltas;
}
