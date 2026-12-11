// Connexion ou création de compte avec un e-mail.

import { icons } from '../ui/icons.js';
import { retour } from '../router.js';
import { creerCompteEmail, connexionEmail, motDePasseOublie, connexionGoogle, messageErreur } from '../auth.js';

export default {
  titre: 'Avec ton e-mail',
  pleinEcran: true,
  rendu(el) {
    let mode = 'creer';

    el.innerHTML = `
      <header class="entete">
        <button class="rond" type="button" data-retour aria-label="Retour">${icons.retour}</button>
        <div class="entete-titres entete-centre"><h1>Avec ton e-mail</h1></div>
        <span class="espace-rond"></span>
      </header>
      <div class="onglets" role="tablist">
        <button type="button" role="tab" data-mode="creer" aria-selected="true">Créer un compte</button>
        <button type="button" role="tab" data-mode="connecter" aria-selected="false">J’ai déjà un compte</button>
      </div>
      <form class="formulaire" novalidate>
        <div class="champ" data-prenom>
          <label for="prenom">Prénom ou surnom</label>
          <input id="prenom" name="prenom" autocomplete="given-name" maxlength="20" required>
        </div>
        <div class="champ">
          <label for="email">E-mail</label>
          <input id="email" name="email" type="email" autocomplete="email" inputmode="email" required>
        </div>
        <div class="champ">
          <label for="mdp">Mot de passe</label>
          <input id="mdp" name="mdp" type="password" autocomplete="new-password" minlength="8" required>
          <small data-aide-mdp>8 caractères minimum</small>
        </div>
        <p class="erreur" role="alert"></p>
        <p class="info" role="status"></p>
        <button class="btn btn-principal btn-bloc" type="submit">Créer mon compte</button>
        <button class="lien-discret" type="button" data-oubli hidden>Mot de passe oublié ?</button>
      </form>
      <div class="separateur">ou</div>
      <button class="btn-pilule" type="button" data-google>${icons.google}Continuer avec Google</button>
    `;

    const form = el.querySelector('form');
    const erreur = el.querySelector('.erreur');
    const info = el.querySelector('.info');
    const envoyer = form.querySelector('[type="submit"]');

    function changerMode(m) {
      mode = m;
      el.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === m));
      el.querySelector('[data-prenom]').hidden = m !== 'creer';
      el.querySelector('[data-aide-mdp]').hidden = m !== 'creer';
      el.querySelector('[data-oubli]').hidden = m === 'creer';
      form.mdp.autocomplete = m === 'creer' ? 'new-password' : 'current-password';
      envoyer.textContent = m === 'creer' ? 'Créer mon compte' : 'Me connecter';
      erreur.textContent = info.textContent = '';
    }

    el.querySelector('[data-retour]').addEventListener('click', () => retour('connexion'));
    el.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => changerMode(b.dataset.mode)));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      erreur.textContent = info.textContent = '';
      const prenom = form.prenom.value.trim();
      const email = form.email.value.trim();
      const mdp = form.mdp.value;
      if (mode === 'creer' && !prenom) return (erreur.textContent = 'Indique ton prénom ou ton surnom.');
      if (!email) return (erreur.textContent = 'Indique ton adresse e-mail.');
      if (mode === 'creer' && mdp.length < 8) return (erreur.textContent = 'Mot de passe trop court : 8 caractères minimum.');
      if (!mdp) return (erreur.textContent = 'Indique ton mot de passe.');

      envoyer.disabled = true;
      try {
        if (mode === 'creer') await creerCompteEmail(prenom, email, mdp);
        else await connexionEmail(email, mdp);
        // La suite (aller dans la ligue) se fait toute seule une fois connecté.
      } catch (err) {
        erreur.textContent = messageErreur(err);
      } finally {
        envoyer.disabled = false;
      }
    });

    el.querySelector('[data-oubli]').addEventListener('click', async () => {
      erreur.textContent = info.textContent = '';
      const email = form.email.value.trim();
      if (!email) return (erreur.textContent = 'Indique d’abord ton e-mail ci-dessus.');
      try {
        await motDePasseOublie(email);
        info.textContent = 'C’est envoyé : regarde tes e-mails (et les indésirables).';
      } catch (err) { erreur.textContent = messageErreur(err); }
    });

    el.querySelector('[data-google]').addEventListener('click', async () => {
      erreur.textContent = '';
      try { await connexionGoogle(); } catch (err) { erreur.textContent = messageErreur(err); }
    });

    changerMode('creer');
  },
};
