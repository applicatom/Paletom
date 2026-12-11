// Navigation entre les pages, par l'adresse (#/accueil, #/classement…).
// Chaque page est un module qui exporte { titre, pleinEcran?, rendu(el, params) }.

import { dessinerNav } from './ui/nav.js';

const pages = {};
let nettoyage = null;

export function declarerPage(nom, module) {
  pages[nom] = module;
}

export function aller(nom) {
  location.hash = '#/' + nom;
}

// Nombre de pages affichées depuis l'ouverture : sert à savoir si « retour » reste dans l'appli.
let pagesVues = 0;

export function retour(defaut = 'accueil') {
  if (pagesVues > 1) history.back();
  else aller(defaut);
}

function lireAdresse() {
  const [nom, ...params] = location.hash.replace(/^#\/?/, '').split('/');
  return { nom: pages[nom] ? nom : 'accueil', params };
}

async function afficher() {
  const { nom, params } = lireAdresse();
  const page = pages[nom];
  const el = document.getElementById('page');

  pagesVues++;
  if (typeof nettoyage === 'function') nettoyage();
  nettoyage = null;

  document.body.classList.toggle('plein-ecran', !!page.pleinEcran);
  document.title = page.titre ? `${page.titre} · Paletom` : 'Paletom';
  dessinerNav(nom);

  el.innerHTML = '';
  nettoyage = await page.rendu(el, params);
  window.scrollTo(0, 0);
  el.focus({ preventScroll: true });
}

export function demarrer() {
  addEventListener('hashchange', afficher);
  return afficher();
}
