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

function ecouterLigue(id) {
  if (id === ligueEcoutee) return;
  stopLigue?.();
  stopLigue = null;
  ligueEcoutee = id;
  session.ligue = null;
  if (!id) return;
  stopLigue = onSnapshot(ref('ligues', id), snap => {
    session.ligue = snap.exists() ? { id: snap.id, ...snap.data() } : null;
    prevenir();
  }, () => { session.ligue = null; prevenir(); });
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
      stopProfil = onSnapshot(ref('users', user.uid), async snap => {
        if (!snap.exists()) {
          // Première connexion : on crée la fiche du joueur.
          const prenom = (user.displayName || '').split(' ')[0] || 'Joueur';
          await setDoc(ref('users', user.uid), { prenom, ligues: [], ligueActive: null, creeLe: serverTimestamp() });
          return;
        }
        session.profil = { uid: user.uid, ...snap.data() };
        ecouterLigue(session.profil.ligueActive);
        session.pret = true;
        prevenir();
        if (premier) { premier = false; resolve(); }
      }, () => { session.pret = true; prevenir(); resolve(); });
    });
  });
}

/** Initiales pour les ronds d'avatar : « Thomas » → « TH ». */
export const initiales = prenom => (prenom || '?').trim().slice(0, 2).toUpperCase();
