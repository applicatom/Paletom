// Ligues : créer, rejoindre avec un code, changer de ligue active.
//
// Données :
//   v2_ligues/{id}            { nom, code, creePar, createurPrenom, membres:[uid], creeLe }
//   v2_ligues/{id}/joueurs/*  { prenom, uid (null pour un ancien joueur pas encore rattaché), ancien?, nbParties?, pep? }
//   v2_codes/{CODE}           { ligueId, nom, createurPrenom, nbJoueurs }  ← aperçu public pour l'écran d'invitation
//   v2_users/{uid}            { prenom, ligues:[id], ligueActive }

import { db, col, ref } from './firebase.js';
import { session } from './session.js';
import {
  getDoc, getDocs, query, where, writeBatch, doc, arrayUnion, serverTimestamp, increment, updateDoc,
} from 'https://cdn.jsdelivr.net/npm/firebase@10.12.0/firestore/+esm';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sans 0/O ni 1/I

const nouveauCode = () =>
  'PALET-' + Array.from(crypto.getRandomValues(new Uint32Array(4)), n => ALPHABET[n % ALPHABET.length]).join('');

/** « palet-ab12 », « PALETAB12 » ou « ab12 » → « PALET-AB12 ». */
export function normaliserCode(saisie) {
  const brut = (saisie || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const fin = brut.startsWith('PALET') ? brut.slice(5) : brut;
  return fin ? 'PALET-' + fin : '';
}

export const lienInvitation = code =>
  `${location.origin}${location.pathname}#/rejoindre/${encodeURIComponent(code)}`;

/** Aperçu d'une ligue à partir de son code (lisible sans être connecté). */
export async function apercuCode(code) {
  const snap = await getDoc(ref('codes', normaliserCode(code)));
  return snap.exists() ? { code: snap.id, ...snap.data() } : null;
}

export async function creerLigue(nom) {
  const { uid, prenom } = session.profil;
  nom = nom.trim();
  for (let essai = 0; essai < 5; essai++) {
    // Pas de vérification préalable du code (un aller-retour de moins) : s'il existe déjà,
    // les règles refusent l'écriture et on réessaie avec un autre code.
    const code = nouveauCode();
    const ligue = doc(col('ligues'));
    const batch = writeBatch(db);
    batch.set(ligue, { nom, code, creePar: uid, createurPrenom: prenom, membres: [uid], creeLe: serverTimestamp() });
    batch.set(ref('codes', code), { ligueId: ligue.id, nom, createurPrenom: prenom, nbJoueurs: 1 });
    batch.set(doc(col('ligues', ligue.id, 'joueurs')), { prenom, uid, creeLe: serverTimestamp() });
    batch.update(ref('users', uid), { ligues: arrayUnion(ligue.id), ligueActive: ligue.id });
    try {
      await batch.commit();
      return ligue.id;
    } catch (e) {
      if (e.code !== 'permission-denied') throw e;
    }
  }
  throw new Error('Impossible de créer un code de ligue, réessaie.');
}

/**
 * Rejoint la ligue du code. Renvoie { ligueId, anciens } :
 * `anciens` = joueurs de la ligue pas encore rattachés à un compte (pour l'écran « Qui es-tu ? »).
 */
export async function rejoindreLigue(code) {
  const { uid } = session.profil;
  const apercu = await apercuCode(code);
  if (!apercu) throw new Error('Code inconnu. Vérifie-le avec la personne qui t’a invité.');
  const { ligueId } = apercu;

  if (!session.profil.ligues?.includes(ligueId)) {
    const batch = writeBatch(db);
    batch.update(ref('ligues', ligueId), { membres: arrayUnion(uid) });
    batch.update(ref('users', uid), { ligues: arrayUnion(ligueId), ligueActive: ligueId });
    await batch.commit();
  } else {
    await changerLigue(ligueId);
  }

  const joueurs = await getDocs(col('ligues', ligueId, 'joueurs'));
  const moi = joueurs.docs.find(d => d.data().uid === uid);
  const anciens = joueurs.docs.filter(d => !d.data().uid).map(d => ({ id: d.id, ...d.data() }));
  return { ligueId, dejaJoueur: !!moi, anciens };
}

/** Crée la fiche joueur du membre dans la ligue (s'il n'en a pas déjà une). */
export async function creerMonJoueur(ligueId) {
  const { uid, prenom } = session.profil;
  const deja = await getDocs(query(col('ligues', ligueId, 'joueurs'), where('uid', '==', uid)));
  if (!deja.empty) return;
  const batch = writeBatch(db);
  batch.set(doc(col('ligues', ligueId, 'joueurs')), { prenom, uid, creeLe: serverTimestamp() });
  batch.update(ref('codes', (await getDoc(ref('ligues', ligueId))).data().code), { nbJoueurs: increment(1) });
  await batch.commit();
}

/** Rattache un ancien joueur (sans compte) au compte connecté. */
export async function rattacher(ligueId, joueurId) {
  const { uid } = session.profil;
  await updateDoc(doc(col('ligues', ligueId, 'joueurs'), joueurId), { uid, rattacheLe: serverTimestamp() });
}

export const changerLigue = ligueId => updateDoc(ref('users', session.profil.uid), { ligueActive: ligueId });

/** Liste des ligues du joueur ({ id, nom, code, membres… }), dans l'ordre où il les a rejointes. */
export async function mesLigues() {
  const ids = session.profil?.ligues || [];
  const snaps = await Promise.all(ids.map(id => getDoc(ref('ligues', id)).catch(() => null)));
  return snaps.filter(s => s?.exists()).map(s => ({ id: s.id, ...s.data() }));
}
