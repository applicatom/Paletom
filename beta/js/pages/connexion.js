// Écran de connexion. Si on arrive par un lien d'invitation, on affiche la ligue qui invite.

import { icons } from '../ui/icons.js';
import { echapper } from '../ui/outils.js';
import { connexionGoogle, messageErreur } from '../auth.js';
import { apercuCode } from '../ligues.js';
import { codeEnAttente } from './rejoindre.js';

function blocInvitation(apercu) {
  const n = apercu.nbJoueurs || 1;
  return `
    <section class="invitation" aria-label="Invitation">
      <span class="surtitre">Invitation</span>
      <span class="qui"><b>${echapper(apercu.createurPrenom)}</b> t’invite à rejoindre</span>
      <span class="nom-ligue">${echapper(apercu.nom)}</span>
      <span class="detail">${n} joueur${n > 1 ? 's' : ''}</span>
    </section>`;
}

const blocAccueil = `
  <section class="invitation">
    <span class="nom-ligue" style="font-size:22px">Vos parties de palet,<br>vos classements.</span>
    <span class="detail">Connecte-toi pour retrouver ta ligue.</span>
  </section>`;

export default {
  titre: 'Connexion',
  pleinEcran: true,
  async rendu(el) {
    const code = codeEnAttente();
    const apercu = code ? await apercuCode(code).catch(() => null) : null;

    el.classList.add('ecran-centre');
    el.innerHTML = `
      <div class="marque"><img src="assets/logo.svg" alt="" width="56" height="56"><span>Paletom</span></div>
      ${apercu ? blocInvitation(apercu) : blocAccueil}
      <div style="height:6px"></div>
      <button class="btn-pilule" type="button" data-google>${icons.google}Continuer avec Google</button>
      <a class="btn-pilule" href="#/email" style="text-decoration:none">${icons.email}Continuer avec un e-mail</a>
      <p class="erreur" role="alert"></p>
    `;

    const erreur = el.querySelector('.erreur');
    const google = el.querySelector('[data-google]');
    google.addEventListener('click', async () => {
      erreur.textContent = '';
      google.disabled = true;
      try { await connexionGoogle(); }
      catch (err) { erreur.textContent = messageErreur(err); }
      finally { google.disabled = false; }
    });
  },
};
