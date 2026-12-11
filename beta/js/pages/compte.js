// Mon compte (ouvert depuis le rond en haut à droite). Pour l'instant : l'apparence.

import { icons } from '../ui/icons.js';
import { retour } from '../router.js';
import { choixTheme, changerTheme } from '../theme.js';

const OPTIONS = [
  { val: 'auto', label: 'Automatique', sub: 'Suit le réglage du téléphone' },
  { val: 'clair', label: 'Clair', sub: '' },
  { val: 'sombre', label: 'Sombre', sub: '' },
];

export default {
  titre: 'Mon compte',
  pleinEcran: true,
  rendu(el) {
    const actuel = choixTheme();
    el.innerHTML = `
      <header class="entete">
        <button class="rond" type="button" data-retour aria-label="Retour">${icons.retour}</button>
        <div class="entete-titres entete-centre"><h1>Mon compte</h1></div>
        <span class="espace-rond"></span>
      </header>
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
      <p style="margin:6px 2px 0;font-size:13px;color:var(--muted)">Le reste de Mon compte (photo, ligues, règles, le Lab…) arrive à l'étape 7.</p>
    `;
    el.querySelector('[data-retour]').addEventListener('click', () => retour());
    el.querySelector('fieldset').addEventListener('change', e => changerTheme(e.target.value));
  },
};
