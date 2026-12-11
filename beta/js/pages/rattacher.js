// « Qui es-tu dans cette ligue ? » : relier son compte à un joueur qui existait avant les comptes.

import { remplacer } from '../router.js';
import { session, initiales } from '../session.js';
import { rattacher, creerMonJoueur } from '../ligues.js';
import { echapper } from '../ui/outils.js';
import { anciensProposes } from './rejoindre.js';
import { col, ref } from '../firebase.js';
import { getDoc, getDocs } from 'https://cdn.jsdelivr.net/npm/firebase@10.12.0/firestore/+esm';

const nombre = n => new Intl.NumberFormat('fr-FR').format(n);

export default {
  titre: 'Qui es-tu ?',
  pleinEcran: true,
  async rendu(el, [ligueId]) {
    let anciens = anciensProposes;
    if (!anciens.length) {
      const snap = await getDocs(col('ligues', ligueId, 'joueurs'));
      anciens = snap.docs.filter(d => !d.data().uid).map(d => ({ id: d.id, ...d.data() }));
    }
    if (!anciens.length) { await creerMonJoueur(ligueId); return remplacer('accueil'); }

    anciens.sort((a, b) => (b.nbParties || 0) - (a.nbParties || 0));
    const nomLigue = session.ligue?.id === ligueId ? session.ligue.nom
      : (await getDoc(ref('ligues', ligueId))).data()?.nom || 'la ligue';
    let choisi = null;

    el.innerHTML = `
      <header style="padding-top:8px">
        <h1 style="font-size:24px;line-height:1.15">Qui es-tu dans ${echapper(nomLigue)} ?</h1>
        <p class="texte-doux" style="text-align:left;margin-top:6px">Choisis ton joueur : tes parties et ton PEP passent sur ton compte.</p>
      </header>
      <div class="carte liste-choix" role="list">
        ${anciens.map(j => `
          <button class="ligne" type="button" role="listitem" data-id="${j.id}" aria-pressed="false">
            <span class="avatar">${echapper(initiales(j.prenom))}</span>
            <span class="ligne-texte">
              <span style="font-weight:600">${echapper(j.prenom)}</span>
              ${j.nbParties ? `<small>${j.nbParties} partie${j.nbParties > 1 ? 's' : ''}${j.pep ? ' · ' + nombre(Math.round(j.pep)) + ' PEP' : ''}</small>` : ''}
            </span>
            <span class="coche" aria-hidden="true" hidden>✓</span>
          </button>`).join('')}
      </div>
      <button class="lien-discret" type="button" data-nouveau>Je ne suis pas dans la liste</button>
      <p class="erreur" role="alert"></p>
      <button class="btn btn-principal btn-bloc" type="button" data-valider disabled>Choisis ton joueur</button>
    `;

    const valider = el.querySelector('[data-valider]');
    const erreur = el.querySelector('.erreur');

    el.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => {
      choisi = anciens.find(j => j.id === b.dataset.id);
      el.querySelectorAll('[data-id]').forEach(x => {
        const oui = x === b;
        x.setAttribute('aria-pressed', oui);
        x.querySelector('.coche').hidden = !oui;
      });
      valider.disabled = false;
      valider.textContent = `C’est moi, ${choisi.prenom}`;
    }));

    valider.addEventListener('click', async () => {
      erreur.textContent = '';
      valider.disabled = true;
      try {
        await rattacher(ligueId, choisi.id);
        remplacer('accueil');
      } catch {
        erreur.textContent = 'Ce joueur vient peut-être d’être pris. Réessaie.';
        valider.disabled = false;
      }
    });

    el.querySelector('[data-nouveau]').addEventListener('click', async () => {
      await creerMonJoueur(ligueId);
      remplacer('accueil');
    });
  },
};
