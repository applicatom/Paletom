import { icons } from '../ui/icons.js';
import { chantier } from '../ui/chantier.js';

export default {
  titre: 'Accueil',
  rendu(el) {
    el.innerHTML = `
      <header class="entete">
        <div class="entete-titres">
          <span class="sous-titre">Ta ligue</span>
          <h1>Paletom</h1>
        </div>
        <a class="rond" href="#/accueil" aria-label="Notifications (bientôt)">${icons.cloche}</a>
        <a class="rond rond-avatar" href="#/compte" aria-label="Mon compte">TM</a>
      </header>
      ${chantier('Le fil de la ligue', 4)}
    `;
  },
};
