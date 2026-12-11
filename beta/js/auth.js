// Connexion : Google ou e-mail + mot de passe (Firebase Authentication).

import { app, ref } from './firebase.js';
import { setDoc } from 'https://cdn.jsdelivr.net/npm/firebase@10.12.0/firestore/+esm';
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  getRedirectResult, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendPasswordResetEmail, updateProfile, signOut, setPersistence, browserLocalPersistence,
} from 'https://cdn.jsdelivr.net/npm/firebase@10.12.0/auth/+esm';

export const auth = getAuth(app);
auth.languageCode = 'fr';
setPersistence(auth, browserLocalPersistence).catch(() => {});
getRedirectResult(auth).catch(() => {});

/** Appelle cb(utilisateur | null) à chaque connexion / déconnexion. */
export const surConnexion = cb => onAuthStateChanged(auth, cb);

export async function connexionGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    // Certaines appli installées bloquent les fenêtres : on passe par une redirection.
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider);
    } else throw e;
  }
}

export async function creerCompteEmail(prenom, email, motDePasse) {
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), motDePasse);
  await updateProfile(user, { displayName: prenom.trim() });
  // La fiche du joueur a pu être créée avant que le prénom soit connu : on le corrige.
  await setDoc(ref('users', user.uid), { prenom: prenom.trim() }, { merge: true });
  return user;
}

export const connexionEmail = (email, motDePasse) =>
  signInWithEmailAndPassword(auth, email.trim(), motDePasse);

export const motDePasseOublie = email => sendPasswordResetEmail(auth, email.trim());

export const deconnexion = () => signOut(auth);

/** Message d'erreur compréhensible à partir d'une erreur Firebase. */
export function messageErreur(e) {
  const messages = {
    'auth/invalid-email': 'Cette adresse e-mail n’a pas l’air valide.',
    'auth/missing-email': 'Indique ton adresse e-mail.',
    'auth/email-already-in-use': 'Un compte existe déjà avec cet e-mail. Passe par « J’ai déjà un compte ».',
    'auth/weak-password': 'Mot de passe trop court : 8 caractères minimum.',
    'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
    'auth/wrong-password': 'E-mail ou mot de passe incorrect.',
    'auth/user-not-found': 'Aucun compte avec cet e-mail.',
    'auth/too-many-requests': 'Trop d’essais. Réessaie dans quelques minutes.',
    'auth/network-request-failed': 'Pas de connexion internet.',
    'auth/popup-closed-by-user': '',
    'auth/cancelled-popup-request': '',
    'auth/operation-not-allowed': 'Ce mode de connexion n’est pas encore activé.',
    'auth/unauthorized-domain': 'Cette adresse n’est pas encore autorisée pour la connexion.',
  };
  return e.code in messages ? messages[e.code] : 'Oups, ça n’a pas marché. Réessaie.';
}
