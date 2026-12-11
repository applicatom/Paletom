// Accueil : salut, ta saison (rang, PEP, forme), le fil de la ligue, bouton Nouvelle partie.

import { icons } from '../ui/icons.js';
import { entete } from '../ui/entete.js';
import { echapper, partager, toast } from '../ui/outils.js';
import { session } from '../session.js';
import { lienInvitation } from '../ligues.js';
import { joueursLigue, monJoueur } from '../parties.js';
import { chargerParties, ligneFil } from '../fil.js';
import { pepDe } from '../pep.js';

export const MIN_PARTIES_CLASSE = 5;
const nombre = n => new Intl.NumberFormat('fr-FR').format(n);

function blocSaison(moi, joueurs) {
  if (!moi) return '';
  const nb = moi.nbParties || 0;
  const classes = joueurs
    .filter(j => (j.nbParties || 0) >= MIN_PARTIES_CLASSE)
    .sort((a, b) => pepDe(b, 'general') - pepDe(a, 'general'));
  const rang = classes.findIndex(j => j.id === moi.id) + 1;
  const forme = (moi.forme || []).slice(0, 5);
  const delta = moi.dernierDelta;

  const rangHtml = rang
    ? `<span class="saison-chiffre">${rang}<small>${rang === 1 ? 'er' : 'e'}</small></span><span class="saison-note">sur ${classes.length}</span>`
    : `<span class="saison-chiffre">–</span><span class="saison-note">${MIN_PARTIES_CLASSE - nb} partie${MIN_PARTIES_CLASSE - nb > 1 ? 's' : ''} avant d’être classé</span>`;
  const pepHtml = `<span class="saison-chiffre">${nombre(pepDe(moi, 'general'))}</span>
    ${delta != null ? `<span class="saison-note ${delta >= 0 ? 'saison-pos' : 'saison-neg'}">${delta >= 0 ? '+' : '−'}${Math.abs(delta)} dernière partie</span>` : '<span class="saison-note">PEP de départ</span>'}`;
  const formeHtml = forme.length
    ? `<span class="saison-chiffre">${forme.filter(r => r === 'V').length}/${forme.length}</span>
       <span class="forme" aria-label="${forme.map(r => (r === 'V' ? 'victoire' : 'défaite')).join(', ')}">${
         [...forme].reverse().map(r => `<span class="${r === 'V' ? 'forme-v' : 'forme-d'}"></span>`).join('')}</span>`
    : '<span class="saison-chiffre">–</span><span class="saison-note">Pas encore joué</span>';

  return `
    <a class="bloc-vert saison" href="#/classement" aria-label="Ta saison : voir le classement">
      <span class="saison-titre">Ta saison</span>
      <span class="saison-case"><span class="saison-label">Rang</span>${rangHtml}</span>
      <span class="saison-case"><span class="saison-label">PEP</span>${pepHtml}</span>
      <span class="saison-case"><span class="saison-label">Forme</span>${formeHtml}</span>
    </a>`;
}

export default {
  titre: 'Accueil',
  async rendu(el) {
    const { profil, ligue } = session;
    const [joueurs, fil] = await Promise.all([
      joueursLigue(),
      chargerParties(4).catch(e => { console.error(e); return null; }),
    ]);
    const moi = monJoueur(joueurs);
    // « Invite tes potes » : tant qu'on est seul dans la ligue (joueurs avec ou sans compte), sauf si on l'a fermé.
    const cleFerme = `paletom2_invite_ferme_${ligue?.id}`;
    const seul = ligue && joueurs.length < 2 && !localStorage.getItem(cleFerme);

    const filHtml = !fil
      ? '<p class="texte-doux" style="padding:14px">Impossible de charger le fil. Vérifie ta connexion.</p>'
      : fil.parties.length
        ? fil.parties.map(p => ligneFil(p, moi?.id)).join('')
        : `<div class="fil-vide"><strong>Aucune partie pour l’instant</strong><span>La première partie enregistrée apparaîtra ici.</span></div>`;

    el.innerHTML = `
      ${entete(`
        <a class="entete-titres" href="#/ligues" style="text-decoration:none;color:inherit" aria-label="Changer de ligue (${echapper(ligue?.nom || '')})">
          <span class="sous-titre" style="display:flex;align-items:center;gap:4px;font-weight:600;color:var(--ink)">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${echapper(ligue?.nom || '…')}</span> ▾</span>
          <h1>Salut ${echapper(profil?.prenom || '')}</h1>
        </a>`)}
      ${seul ? `
        <section class="bloc-vert" data-bloc-invite style="display:flex;flex-direction:column;gap:12px;position:relative">
          <button type="button" data-fermer-invite aria-label="Masquer ce bloc"
            style="position:absolute;top:10px;right:10px;width:36px;height:36px;border:0;border-radius:50%;background:#FFFFFF1F;color:#FFFFFF;display:flex;align-items:center;justify-content:center">${icons.fermer}</button>
          <span style="font-family:var(--font-titre);font-size:20px;font-weight:600;padding-right:40px">Invite tes potes</span>
          <span style="color:var(--dark-muted);font-size:14px">Envoie-leur le lien de la ligue. Code : <b style="color:#fff">${echapper(ligue.code)}</b></span>
          <button class="btn btn-pilule" type="button" data-inviter style="height:48px">${icons.partager}Envoyer l’invitation</button>
        </section>` : ''}
      ${blocSaison(moi, joueurs)}
      <section style="display:flex;flex-direction:column;gap:8px" aria-labelledby="titre-fil">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <h2 class="titre-section" id="titre-fil">Le fil de la ligue</h2>
          ${fil?.parties.length ? '<a class="lien-discret" href="#/parties">Tout voir</a>' : ''}
        </div>
        <div class="carte">${filHtml}</div>
      </section>
      <div class="cta-bas">
        <a class="btn btn-principal btn-bloc" href="#/nouvelle"><span class="plus-rond">${icons.plus}</span>Nouvelle partie</a>
      </div>
    `;
    el.querySelector('[data-fermer-invite]')?.addEventListener('click', () => {
      localStorage.setItem(cleFerme, '1');
      el.querySelector('[data-bloc-invite]').remove();
      toast('Le lien d’invitation reste dans Mes ligues');
    });
    el.querySelector('[data-inviter]')?.addEventListener('click', () => partager({
      titre: `Rejoins ${ligue.nom} sur Paletom`,
      texte: `${profil.prenom} t’invite dans la ligue « ${ligue.nom} » sur Paletom (code ${ligue.code}) :`,
      lien: lienInvitation(ligue.code),
    }));
  },
};
