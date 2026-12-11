// Mes ligues : changer de ligue active (partout dans l'appli), inviter, rejoindre ou créer.

import { icons } from '../ui/icons.js';
import { retour } from '../router.js';
import { session, initiales } from '../session.js';
import { mesLigues, changerLigue, lienInvitation } from '../ligues.js';
import { echapper, partager, toast } from '../ui/outils.js';

export default {
  titre: 'Mes ligues',
  pleinEcran: true,
  async rendu(el) {
    el.innerHTML = `
      <header class="entete">
        <button class="rond" type="button" data-retour aria-label="Retour">${icons.retour}</button>
        <div class="entete-titres entete-centre"><h1>Mes ligues</h1></div>
        <span class="espace-rond"></span>
      </header>
      <div class="carte liste-choix" data-liste><p class="texte-doux" style="padding:16px">Chargement…</p></div>
      <a class="btn btn-secondaire btn-bloc" href="#/bienvenue">${icons.plus}Rejoindre ou créer une ligue</a>
    `;
    el.querySelector('[data-retour]').addEventListener('click', () => retour());

    const ligues = await mesLigues();
    const liste = el.querySelector('[data-liste]');
    const active = session.profil?.ligueActive;

    liste.innerHTML = ligues.map(l => `
      <div class="ligne${l.id === active ? ' ligne-active' : ''}">
        <button type="button" data-choisir="${l.id}" style="all:unset;display:flex;align-items:center;gap:12px;flex:1;min-width:0;cursor:pointer">
          <span class="avatar${l.id === active ? ' avatar-moi' : ''}">${echapper(initiales(l.nom))}</span>
          <span class="ligne-texte">
            <span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${echapper(l.nom)}</span>
            <small>${l.membres.length} membre${l.membres.length > 1 ? 's' : ''} · code ${echapper(l.code)}</small>
          </span>
        </button>
        <button class="rond" type="button" data-inviter="${l.id}" aria-label="Inviter dans ${echapper(l.nom)}">${icons.partager}</button>
      </div>`).join('') || '<p class="texte-doux" style="padding:16px">Aucune ligue pour l’instant.</p>';

    liste.querySelectorAll('[data-choisir]').forEach(b => b.addEventListener('click', async () => {
      if (b.dataset.choisir !== active) {
        await changerLigue(b.dataset.choisir);
        toast('Ligue changée');
      }
      retour();
    }));

    liste.querySelectorAll('[data-inviter]').forEach(b => b.addEventListener('click', () => {
      const l = ligues.find(x => x.id === b.dataset.inviter);
      partager({
        titre: `Rejoins ${l.nom} sur Paletom`,
        texte: `${session.profil.prenom} t’invite dans la ligue « ${l.nom} » sur Paletom (code ${l.code}) :`,
        lien: lienInvitation(l.code),
      });
    }));
  },
};
