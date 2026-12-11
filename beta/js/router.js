// Navigation entre les pages, par l'adresse (#/accueil, #/classement…).
// Chaque page est un module qui exporte { titre, pleinEcran?, rendu(el, params) }.
// rendu peut renvoyer une fonction de nettoyage, appelée quand on quitte la page.

import { dessinerNav } from './ui/nav.js';

const pages = {};
let nettoyage = null;
let garde = () => null;

// Nombre de pages affichées depuis l'ouverture : sert à savoir si « retour » reste dans l'appli.
let pagesVues = 0;

export function declarerPage(nom, module) {
  pages[nom] = module;
}

/** La garde reçoit (nom, params) et renvoie null, ou l'adresse où rediriger (ex. 'connexion'). */
export function declarerGarde(fn) {
  garde = fn;
}

export function aller(adresse) {
  location.hash = '#/' + adresse;
}

export function remplacer(adresse) {
  history.replaceState(null, '', '#/' + adresse);
  afficher(); // volontairement sans attendre : peut être appelé pendant l'affichage d'une page
}

export function retour(defaut = 'accueil') {
  if (pagesVues > 1) history.back();
  else aller(defaut);
}

function lireAdresse() {
  const [nom, ...params] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  return { nom: pages[nom] ? nom : 'accueil', params };
}

let enCours = Promise.resolve();

function afficher() {
  enCours = enCours.then(afficherMaintenant, afficherMaintenant);
  return enCours;
}

async function afficherMaintenant() {
  const { nom, params } = lireAdresse();
  const redirection = garde(nom, params);
  if (redirection && redirection !== [nom, ...params].join('/')) {
    history.replaceState(null, '', '#/' + redirection);
    return afficherMaintenant();
  }

  const page = pages[nom];
  const el = document.getElementById('page');

  pagesVues++;
  if (typeof nettoyage === 'function') nettoyage();
  nettoyage = null;

  document.body.classList.toggle('plein-ecran', !!page.pleinEcran);
  document.title = page.titre ? `${page.titre} · Paletom` : 'Paletom';
  dessinerNav(nom);

  el.className = 'page';
  el.innerHTML = '';
  nettoyage = await page.rendu(el, params);
  window.scrollTo(0, 0);
  el.focus({ preventScroll: true });
}

/** Redessine la page actuelle (après une connexion, un changement de ligue…). */
export const rafraichir = () => afficher();

export function demarrer() {
  addEventListener('hashchange', afficher);
  return afficher();
}
