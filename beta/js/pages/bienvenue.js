// Rejoindre une ligue avec un code, ou en créer une.
// Affiché après la première connexion (pas encore de ligue), et depuis « Mes ligues ».

import { icons } from '../ui/icons.js';
import { aller, retour, remplacer } from '../router.js';
import { session } from '../session.js';
import { creerLigue, normaliserCode } from '../ligues.js';
import { garderCode } from './rejoindre.js';
import { echapper } from '../ui/outils.js';

export default {
  titre: 'Rejoindre ou créer une ligue',
  pleinEcran: true,
  rendu(el) {
    const aDesLigues = (session.profil?.ligues || []).length > 0;
    el.innerHTML = `
      <header class="entete">
        ${aDesLigues ? `<button class="rond" type="button" data-retour aria-label="Retour">${icons.retour}</button>` : '<span class="espace-rond"></span>'}
        <div class="entete-titres entete-centre"><h1>${aDesLigues ? 'Nouvelle ligue' : `Salut ${echapper(session.profil?.prenom || '')} !`}</h1></div>
        <span class="espace-rond"></span>
      </header>
      ${aDesLigues ? '' : '<p class="texte-doux">Pour jouer, rejoins la ligue de tes potes ou crée la tienne.</p>'}

      <form class="carte formulaire" data-rejoindre style="padding:16px">
        <h2 class="titre-section" style="padding:0">Rejoindre une ligue</h2>
        <div class="champ champ-code">
          <label for="code">Code de la ligue</label>
          <input id="code" autocomplete="off" autocapitalize="characters" placeholder="PALET-XXXX" required>
          <small>Demande-le à quelqu’un de la ligue.</small>
        </div>
        <p class="erreur" role="alert"></p>
        <button class="btn btn-principal btn-bloc" type="submit">Rejoindre</button>
      </form>

      <form class="carte formulaire" data-creer style="padding:16px">
        <h2 class="titre-section" style="padding:0">Créer une ligue</h2>
        <div class="champ">
          <label for="nom">Nom de la ligue</label>
          <input id="nom" maxlength="40" placeholder="Les Copains du Dimanche" required>
        </div>
        <p class="erreur" role="alert"></p>
        <button class="btn btn-secondaire btn-bloc" type="submit">Créer la ligue</button>
      </form>
    `;

    el.querySelector('[data-retour]')?.addEventListener('click', () => retour('ligues'));

    const fRejoindre = el.querySelector('[data-rejoindre]');
    fRejoindre.addEventListener('submit', e => {
      e.preventDefault();
      const code = normaliserCode(fRejoindre.code.value);
      if (code.length < 10) return (fRejoindre.querySelector('.erreur').textContent = 'Le code ressemble à PALET-AB12.');
      garderCode(code);
      aller('rejoindre');
    });

    const fCreer = el.querySelector('[data-creer]');
    fCreer.addEventListener('submit', async e => {
      e.preventDefault();
      const nom = fCreer.nom.value.trim();
      const erreur = fCreer.querySelector('.erreur');
      if (nom.length < 2) return (erreur.textContent = 'Donne un nom à ta ligue.');
      const bouton = fCreer.querySelector('[type="submit"]');
      bouton.disabled = true;
      bouton.textContent = 'Création de la ligue…';
      try {
        await creerLigue(nom);
        remplacer('accueil');
      } catch {
        erreur.textContent = 'La ligue n’a pas pu être créée. Réessaie.';
        bouton.disabled = false;
        bouton.textContent = 'Créer la ligue';
      }
    });
  },
};
