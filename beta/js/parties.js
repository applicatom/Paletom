// Joueurs de la ligue et enregistrement des parties.
//
//   v2_ligues/{id}/joueurs/{jid}  + { pep: { general, 1v1, 1v1v1, 2v2, 3v3 }, stats: { general: {v, d}, 1v1: {v, d}… },
//                                   nbParties, forme: ['V','D'…] (10 derniers, récent d'abord), dernierDelta }
//   v2_ligues/{id}/parties/{pid}  { format, taille, type, maxPts, finale, equipes: [{ joueurs, score }], gagnante,
//                                   chauds, joueLe, creePar, creeLe, pep: { jid: delta }, prenoms: { jid: prenom } }

import { db, col } from './firebase.js';
import { session } from './session.js';
import { calculerDeltas, champPep, pepDe, borner } from './pep.js';
import { ref } from './firebase.js';
import {
  getDocs, doc, runTransaction, serverTimestamp, Timestamp, writeBatch, increment,
} from 'https://cdn.jsdelivr.net/npm/firebase@10.12.0/firestore/+esm';

let cache = { ligueId: null, joueurs: [] };

/** Joueurs de la ligue active (lus une fois, puis gardés en mémoire). */
export async function joueursLigue({ forcer = false } = {}) {
  const ligueId = session.profil?.ligueActive;
  if (!ligueId) return [];
  if (!forcer && cache.ligueId === ligueId && cache.joueurs.length) return cache.joueurs;
  const snap = await getDocs(col('ligues', ligueId, 'joueurs'));
  cache = { ligueId, joueurs: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  return cache.joueurs;
}

/**
 * Ajoute à la ligue un joueur sans compte (juste un prénom). Il pourra s'y rattacher
 * plus tard s'il installe l'appli (écran « Qui es-tu ? »). Renvoie le joueur créé.
 */
export async function ajouterJoueur(prenom) {
  const ligueId = session.profil.ligueActive;
  const nouveau = doc(col('ligues', ligueId, 'joueurs'));
  const donnees = { prenom, uid: null, ajoutePar: session.profil.uid, creeLe: serverTimestamp() };
  const batch = writeBatch(db);
  batch.set(nouveau, donnees);
  if (session.ligue?.code) batch.update(ref('codes', session.ligue.code), { nbJoueurs: increment(1) });
  await batch.commit();
  const joueur = { id: nouveau.id, ...donnees };
  if (cache.ligueId === ligueId) cache.joueurs = [...cache.joueurs, joueur];
  return joueur;
}

/** Mon joueur dans la ligue active. */
export const monJoueur = joueurs => joueurs.find(j => j.uid === session.profil?.uid);

/**
 * Enregistre une partie et met à jour PEP et stats des joueurs, en une seule transaction :
 * si deux parties sont enregistrées en même temps, aucune mise à jour n'est perdue.
 * Renvoie { id, deltas, avant: { jid: pep }, apres: { jid: pep } }.
 */
export async function enregistrerPartie({ format, taille, type, maxPts, finale, equipes, chauds, joueLe }) {
  const ligueId = session.profil.ligueActive;
  const ids = equipes.flatMap(e => e.joueurs);
  const gagnante = equipes.findIndex(e => e.score === maxPts);
  const champ = champPep(format);
  const refJoueur = id => doc(col('ligues', ligueId, 'joueurs'), id);
  const refPartie = doc(col('ligues', ligueId, 'parties'));

  const resultat = await runTransaction(db, async tx => {
    const snaps = await Promise.all(ids.map(id => tx.get(refJoueur(id))));
    const joueurs = Object.fromEntries(snaps.map(s => [s.id, s.data()]));
    const partie = { format, maxPts, equipes, gagnante };
    const deltas = calculerDeltas(partie, joueurs);
    const avant = {}, apres = {};

    for (const id of ids) {
      const j = joueurs[id];
      const gagne = equipes[gagnante].joueurs.includes(id);
      const pep = { ...(j.pep || {}) };
      avant[id] = pepDe(j, champ);
      pep[champ] = borner(pepDe(j, champ) + deltas[id]);
      if (champ !== 'general') pep.general = borner(pepDe(j, 'general') + deltas[id]);
      apres[id] = pep[champ];

      const stats = structuredClone(j.stats || {});
      for (const c of new Set([champ, 'general'])) {
        stats[c] = stats[c] || { v: 0, d: 0 };
        stats[c][gagne ? 'v' : 'd'] += 1;
      }
      // Forme : 10 derniers résultats, le plus récent en premier.
      const forme = [gagne ? 'V' : 'D', ...(j.forme || [])].slice(0, 10);
      tx.update(refJoueur(id), {
        pep, stats, forme, dernierDelta: deltas[id],
        nbParties: (j.nbParties || 0) + 1, derniereLe: joueLe,
      });
    }

    tx.set(refPartie, {
      format, taille, type, maxPts, finale: !!finale, equipes, gagnante,
      chauds: !!chauds,
      joueLe: Timestamp.fromDate(joueLe),
      creePar: session.profil.uid,
      creeLe: serverTimestamp(),
      pep: deltas,
      prenoms: Object.fromEntries(ids.map(id => [id, joueurs[id].prenom])),
    });
    return { id: refPartie.id, deltas, avant, apres };
  });

  cache.joueurs = []; // les PEP ont changé : on relira les joueurs
  return resultat;
}
