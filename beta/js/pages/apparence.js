// Premier lancement sur ce téléphone : choisir clair, sombre ou automatique.
// Modifiable ensuite dans Mon compte.

import { aller } from '../router.js';
import { choixTheme, changerTheme } from '../theme.js';

const CLE = 'paletom2_apparence_choisie';
export const apparenceChoisie = () => localStorage.getItem(CLE) === '1';

// Petit aperçu d'écran dans les couleurs du thème.
const apercu = (fond, carte, ligne, vert) => `
  <span aria-hidden="true" style="width:46px;height:64px;border-radius:10px;background:${fond};box-shadow:inset 0 0 0 1px ${ligne};padding:6px;display:flex;flex-direction:column;gap:4px;flex-shrink:0">
    <span style="height:14px;border-radius:4px;background:${vert}"></span>
    <span style="height:9px;border-radius:3px;background:${carte}"></span>
    <span style="height:9px;border-radius:3px;background:${carte}"></span>
  </span>`;

const clair = apercu('#ECE8DB', '#FFFFFF', '#E6DECD', '#1F4D3A');
const sombre = apercu('#101712', '#19221C', '#2A352E', '#2F7A58');
const auto = `<span style="display:flex;gap:4px">${clair}${sombre}</span>`;

const OPTIONS = [
  { val: 'auto', label: 'Automatique', sub: 'Suit le réglage de ton téléphone', visuel: auto },
  { val: 'clair', label: 'Clair', sub: 'Fond crème, idéal en plein soleil', visuel: clair },
  { val: 'sombre', label: 'Sombre', sub: 'Plus doux le soir', visuel: sombre },
];

export default {
  titre: 'Apparence',
  pleinEcran: true,
  rendu(el) {
    const actuel = choixTheme();
    el.classList.add('ecran-centre');
    el.innerHTML = `
      <div class="marque"><img src="assets/logo.svg" alt="" width="48" height="48"></div>
      <header style="text-align:center">
        <h1 style="font-size:26px">Choisis ton style</h1>
        <p class="texte-doux" style="margin-top:6px">Tu pourras le changer quand tu veux dans Mon compte.</p>
      </header>
      <fieldset class="choix" style="border:0;margin:0;padding:0">
        <legend class="visually-hidden">Apparence</legend>
        ${OPTIONS.map(o => `
          <label style="gap:14px">
            <input type="radio" name="theme" value="${o.val}"${o.val === actuel ? ' checked' : ''}>
            ${o.visuel}
            <span class="ligne-texte"><span style="font-weight:700;font-size:16px">${o.label}</span><small>${o.sub}</small></span>
            <span class="radio" aria-hidden="true"></span>
          </label>`).join('')}
      </fieldset>
      <button class="btn btn-principal btn-bloc" type="button" data-continuer>Continuer</button>
    `;
    el.querySelector('fieldset').addEventListener('change', e => changerTheme(e.target.value));
    el.querySelector('[data-continuer]').addEventListener('click', () => {
      changerTheme(el.querySelector('input:checked')?.value || 'auto');
      localStorage.setItem(CLE, '1');
      aller('accueil'); // la garde redirige vers la connexion ou l'invitation si besoin
    });
  },
};
