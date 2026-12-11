// Onglet Parties : toutes les parties de la ligue, de la plus récente à la plus ancienne, par paquets de 20.

import { entete, titreSimple } from '../ui/entete.js';
import { icons } from '../ui/icons.js';
import { joueursLigue, monJoueur } from '../parties.js';
import { chargerParties, ligneFil } from '../fil.js';

const PAQUET = 20;

export default {
  titre: 'Parties',
  async rendu(el) {
    const moi = monJoueur(await joueursLigue());
    el.innerHTML = `
      ${entete(titreSimple('Parties'))}
      <div class="carte" data-liste></div>
      <button class="btn btn-secondaire btn-bloc" type="button" data-plus hidden>Voir les parties plus anciennes</button>
      <p class="texte-doux" data-statut style="text-align:center"></p>
      <div class="cta-bas"><a class="btn btn-principal btn-bloc" href="#/nouvelle"><span class="plus-rond">${icons.plus}</span>Nouvelle partie</a></div>
    `;
    const liste = el.querySelector('[data-liste]');
    const plus = el.querySelector('[data-plus]');
    const statut = el.querySelector('[data-statut]');
    let curseur = null;

    async function suite() {
      plus.disabled = true;
      statut.textContent = 'Chargement…';
      try {
        const r = await chargerParties(PAQUET, curseur);
        curseur = r.curseur;
        liste.insertAdjacentHTML('beforeend', r.parties.map(p => ligneFil(p, moi?.id)).join(''));
        plus.hidden = r.fin;
        statut.textContent = liste.children.length ? '' : 'Aucune partie pour l’instant.';
        liste.hidden = !liste.children.length;
      } catch (e) {
        console.error(e);
        statut.textContent = 'Impossible de charger les parties. Vérifie ta connexion.';
      }
      plus.disabled = false;
    }
    plus.addEventListener('click', suite);
    await suite();
  },
};
