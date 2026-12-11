// État partagé de l'appli : qui est connecté, son profil, sa ligue active.
// Les pages lisent `session` et appellent `surChangement` pour se redessiner.

import { surConnexion } from './auth.js';
import { ref } from './firebase.js';
import { onSnapshot, setDoc, serverTimestamp } from 'https://cdn.jsdelivr.net/npm/firebase@10.12.0/firestore/+esm';

export const session = {
  pret: false,        // true dès qu'on sait si quelqu'un est connecté
  user: null,         // utilisateur Firebase Auth
  profil: null,       // document v2_users/{uid}
  ligue: null,        // document de la ligue active ({ id, ...données })
};

const abonnes = new Set();
export const surChangement = cb => { abonnes.add(cb); return () => abonnes.delete(cb); };
const prevenir = () => abonnes.forEach(cb => cb(session));

let stopProfil = null;
let stopLigue = null;
let ligueEcoutee = null;

function ecouterLigue(id, essai = 0) {
  if (id === ligueEcoutee && essai === 0) return;
  stopLigue?.();
  stopLigue = null;
  ligueEcoutee = id;
  if (essai === 0) session.ligue = null;
  if (!id) return;
  stopLigue = onSnapshot(ref('ligues', id), snap => {
    session.ligue = snap.exists() ? { id: snap.id, ...snap.data() } : null;
    prevenir();
  }, () => {
    // Juste après avoir créé ou rejoint une ligue, le serveur peut ne pas encore la connaître :
    // on réessaie quelques fois avant d'abandonner.
    if (essai < 5 && ligueEcoutee === id) setTimeout(() => ligueEcoutee === id && ecouterLigue(id, essai + 1), 800 * (essai + 1));
    else { session.ligue = null; prevenir(); }
  });
}

export function demarrerSession() {
  return new Promise(resolve => {
    surConnexion(async user => {
      stopProfil?.();
      stopProfil = null;
      session.user = user;
      session.profil = null;
      ecouterLigue(null);

      if (!user) {
        session.pret = true;
        prevenir();
        return resolve();
      }

      let premier = true;
      // includeMetadataChanges : on est aussi prévenu quand le serveur confirme une écriture,
      // pour ouvrir la nouvelle ligue active à ce moment-là.
      stopProfil = onSnapshot(ref('users', user.uid), { includeMetadataChanges: true }, async snap => {
        if (!snap.exists()) {
          // Première connexion : on crée la fiche du joueur.
          const prenom = (user.displayName || '').split(' ')[0] || 'Joueur';
          await setDoc(ref('users', user.uid), { prenom, ligues: [], ligueActive: null, creeLe: serverTimestamp() }, { merge: true });
          return;
        }
        session.profil = { uid: user.uid, ...snap.data() };
        // On attend que le serveur ait confirmé l'écriture avant d'ouvrir la ligue.
        if (!snap.metadata.hasPendingWrites) ecouterLigue(session.profil.ligueActive);
        session.pret = true;
        prevenir();
        if (premier) { premier = false; resolve(); }
      }, () => { session.pret = true; prevenir(); resolve(); });
    });
  });
}

/** Initiales pour les ronds d'avatar : « Thomas » → « TH ». */
export const initiales = prenom => (prenom || '?').trim().slice(0, 2).toUpperCase();
