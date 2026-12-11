// Lien d'invitation : #/rejoindre/PALET-XXXX
// Si on n'est pas connecté, on garde le code et on passe par la connexion ;
// une fois connecté, on rejoint la ligue puis on propose de se rattacher à un ancien joueur.

import { remplacer } from '../router.js';
import { session } from '../session.js';
import { rejoindreLigue, creerMonJoueur, normaliserCode } from '../ligues.js';
import { echapper } from '../ui/outils.js';

const CLE = 'paletom2_code';

export const codeEnAttente = () => localStorage.getItem(CLE);
export const garderCode = code => localStorage.setItem(CLE, normaliserCode(code));
export const oublierCode = () => localStorage.removeItem(CLE);

// Anciens joueurs proposés sur l'écran « Qui es-tu ? » (passés d'une page à l'autre).
export let anciensProposes = [];

export default {
  titre: 'Rejoindre une ligue',
  pleinEcran: true,
  async rendu(el, [code]) {
    if (code) garderCode(code);
    if (!session.user) return remplacer('connexion');
    if (!codeEnAttente()) return remplacer(session.profil?.ligueActive ? 'accueil' : 'bienvenue');

    el.classList.add('ecran-centre');
    el.innerHTML = `<p class="texte-doux">On t’ajoute à la ligue…</p>`;
    try {
      const { ligueId, dejaJoueur, anciens } = await rejoindreLigue(codeEnAttente());
      oublierCode();
      if (!dejaJoueur && anciens.length) {
        anciensProposes = anciens;
        return remplacer('rattacher/' + ligueId);
      }
      if (!dejaJoueur) await creerMonJoueur(ligueId);
      remplacer('accueil');
    } catch (e) {
      oublierCode();
      el.innerHTML = `
        <p class="texte-doux">${echapper(e.message || 'Impossible de rejoindre cette ligue.')}</p>
        <a class="lien-discret" href="#/bienvenue">Entrer un autre code</a>`;
    }
  },
};
