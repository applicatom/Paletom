import { icons } from '../ui/icons.js';
import { chantier } from '../ui/chantier.js';
import { echapper, partager } from '../ui/outils.js';
import { session, initiales } from '../session.js';
import { lienInvitation } from '../ligues.js';

export default {
  titre: 'Accueil',
  rendu(el) {
    const { profil, ligue } = session;
    const seul = ligue && ligue.membres.length < 2;
    el.innerHTML = `
      <header class="entete">
        <a class="entete-titres" href="#/ligues" style="text-decoration:none;color:inherit" aria-label="Changer de ligue">
          <span class="sous-titre">Ta ligue ▾</span>
          <h1 style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${echapper(ligue?.nom || '…')}</h1>
        </a>
        <span class="rond" aria-label="Notifications (bientôt)" style="opacity:.5">${icons.cloche}</span>
        <a class="rond rond-avatar" href="#/compte" aria-label="Mon compte">${echapper(initiales(profil?.prenom))}</a>
      </header>
      ${seul ? `
        <section class="bloc-vert" style="display:flex;flex-direction:column;gap:12px">
          <span style="font-family:var(--font-titre);font-size:20px;font-weight:600">Invite tes potes</span>
          <span style="color:var(--dark-muted);font-size:14px">Envoie-leur le lien de la ligue. Code : <b style="color:#fff">${echapper(ligue.code)}</b></span>
          <button class="btn btn-pilule" type="button" data-inviter style="height:48px">${icons.partager}Envoyer l’invitation</button>
        </section>` : ''}
      ${chantier('Le fil de la ligue', 4)}
    `;
    el.querySelector('[data-inviter]')?.addEventListener('click', () => partager({
      titre: `Rejoins ${ligue.nom} sur Paletom`,
      texte: `${profil.prenom} t’invite dans la ligue « ${ligue.nom} » sur Paletom (code ${ligue.code}) :`,
      lien: lienInvitation(ligue.code),
    }));
  },
};
