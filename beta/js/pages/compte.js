// Mon compte (ouvert depuis le rond en haut à droite).

import { icons } from '../ui/icons.js';
import { retour } from '../router.js';
import { choixTheme, changerTheme } from '../theme.js';
import { session, initiales } from '../session.js';
import { deconnexion } from '../auth.js';
import { echapper } from '../ui/outils.js';

const OPTIONS = [
  { val: 'auto', label: 'Automatique', sub: 'Suit le réglage du téléphone' },
  { val: 'clair', label: 'Clair', sub: '' },
  { val: 'sombre', label: 'Sombre', sub: '' },
];

export default {
  titre: 'Mon compte',
  pleinEcran: true,
  rendu(el) {
    const { profil, user, ligue } = session;
    const actuel = choixTheme();
    el.innerHTML = `
      <header class="entete">
        <button class="rond" type="button" data-retour aria-label="Retour">${icons.retour}</button>
        <div class="entete-titres entete-centre"><h1>Mon compte</h1></div>
        <span class="espace-rond"></span>
      </header>

      <div class="carte">
        <div class="ligne">
          <span class="avatar avatar-moi" style="width:48px;height:48px;font-size:15px">${echapper(initiales(profil?.prenom))}</span>
          <span class="ligne-texte">
            <span style="font-weight:700;font-size:17px">${echapper(profil?.prenom)}</span>
            <small>${echapper(user?.email || '')}</small>
          </span>
        </div>
        <a class="ligne" href="#/ligues">
          <span class="ligne-texte"><span style="font-weight:600">Mes ligues</span><small>${echapper(ligue?.nom || 'Aucune ligue')}</small></span>
          <span class="chevron">${icons.chevron}</span>
        </a>
      </div>

      <h2 class="titre-section">Apparence</h2>
      <fieldset class="choix" style="border:0;margin:0;padding:0">
        <legend class="visually-hidden">Apparence</legend>
        ${OPTIONS.map(o => `
          <label>
            <input type="radio" name="theme" value="${o.val}"${o.val === actuel ? ' checked' : ''}>
            <span class="ligne-texte"><span style="font-weight:600">${o.label}</span>${o.sub ? `<small>${o.sub}</small>` : ''}</span>
            <span class="radio" aria-hidden="true"></span>
          </label>`).join('')}
      </fieldset>

      <p style="margin:2px 2px 0;font-size:13px;color:var(--muted)">La photo, les règles, le Lab et le reste arrivent à l’étape 7.</p>
      <button class="lien-discret" type="button" data-deconnexion style="color:var(--neg);margin-top:8px">Me déconnecter</button>
    `;
    el.querySelector('[data-retour]').addEventListener('click', () => retour());
    el.querySelector('fieldset').addEventListener('change', e => changerTheme(e.target.value));
    el.querySelector('[data-deconnexion]').addEventListener('click', () => deconnexion());
  },
};
