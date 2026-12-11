// Connexion à Firebase.
// La nouvelle version écrit uniquement dans des collections qui commencent par "v2_" :
// les données de l'appli actuelle (ligues, idees, config) ne sont jamais touchées.

import { initializeApp } from 'https://cdn.jsdelivr.net/npm/firebase@10.12.0/app/+esm';
import { getFirestore, collection, doc } from 'https://cdn.jsdelivr.net/npm/firebase@10.12.0/firestore/+esm';

export const app = initializeApp({
  apiKey: 'AIzaSyBLyQ_M-zGZBJ2N1ATeXnkAinV3dOBxBBU',
  authDomain: 'paletom-f0fbf.firebaseapp.com',
  projectId: 'paletom-f0fbf',
  storageBucket: 'paletom-f0fbf.firebasestorage.app',
  messagingSenderId: '850183113952',
  appId: '1:850183113952:web:42720d8d34febd30931485',
});

export const db = getFirestore(app);

const PREFIXE = 'v2_';

/** Référence à une collection de la nouvelle version, ex. col('ligues') → "v2_ligues". */
export const col = (nom, ...suite) => collection(db, PREFIXE + nom, ...suite);

/** Référence à un document de la nouvelle version, ex. ref('ligues', id). */
export const ref = (nom, ...suite) => doc(db, PREFIXE + nom, ...suite);
