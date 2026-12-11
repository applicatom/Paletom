// Nouvelle partie : format, type, joueurs, puis « Score final » (ou « Jouer en direct », en V3).

import { icons } from '../ui/icons.js';
import { aller, retour } from '../router.js';
import { session, initiales } from '../session.js';
import { echapper } from '../ui/outils.js';
import { ouvrirFeuille } from '../ui/feuille.js';
import { FORMATS, typesPour, typeDe, detailType, individuel, libelleFormat } from '../formats.js';
import { lireBrouillon, ecrireBrouillon, nouveauBrouillon, changerFormat, complet } from '../brouillon.js';
import { joueursLigue, monJoueur, ajouterJoueur } from '../parties.js';

const etoile = '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';

export default {
  titre: 'Nouvelle partie',
  pleinEcran: true,
  async rendu(el) {
    const ligueId = session.profil.ligueActive;
    const joueurs = await joueursLigue();
    const moi = monJoueur(joueurs);
    const parId = Object.fromEntries(joueurs.map(j => [j.id, j]));

    let b = lireBrouillon();
    if (!b || b.ligueId !== ligueId) b = { ...nouveauBrouillon(moi?.id), ligueId };
    // Un joueur qui n'existe plus dans la ligue est retiré.
    b.equipes = b.equipes.map(eq => eq.map(id => (id && parId[id] ? id : null)));

    const maj = nouveau => { b = nouveau; ecrireBrouillon(b); dessiner(); };

    function ligneJoueur(i, k, etiquette, premiere) {
      const j = parId[b.equipes[i][k]];
      return `
        <button type="button" class="ligne ligne-joueur" data-place="${i},${k}" ${premiere ? '' : ''}>
          <span class="etiq">${etiquette}</span>
          ${j ? `<span class="avatar avatar-sm${j.id === moi?.id ? ' avatar-moi' : ''}">${echapper(initiales(j.prenom))}</span>
                 <span class="nom" style="flex:1">${echapper(j.prenom)}</span>`
              : '<span class="vide" style="flex:1">Choisir…</span>'}
          <span class="chevron">${icons.chevron}</span>
        </button>`;
    }

    function dessiner() {
      const type = typeDe(b.format, b.type);
      const indiv = individuel(b.format);
      const cartes = indiv
        ? `<div class="carte">${b.equipes.map((_, i) => ligneJoueur(i, 0, `Joueur ${i + 1}`)).join('')}</div>`
        : b.equipes.map((eq, i) => `
            <div class="carte">
              <div class="carte-entete">Équipe ${i + 1}</div>
              ${eq.map((_, k) => ligneJoueur(i, k, `Joueur ${k + 1}`)).join('')}
            </div>`).join('');
      const pret = complet(b);

      el.innerHTML = `
        <header class="entete">
          <button class="rond" type="button" data-fermer aria-label="Fermer">${icons.fermer}</button>
          <div class="entete-titres entete-centre"><h1>Nouvelle partie</h1><span class="sous-titre">${echapper(session.ligue?.nom || '')}</span></div>
          <span class="espace-rond"></span>
        </header>

        <section class="bloc-vert bloc-partie${type.finale ? ' finale' : ''}" aria-label="La partie">
          <button type="button" class="ligne" data-format>
            <span class="etiq">Format</span>
            <span class="ligne-texte"><span class="val">${echapper(libelleFormat(b.format, b.taille))}</span></span>
            <span class="chevron">${icons.chevron}</span>
          </button>
          <button type="button" class="ligne" data-type>
            <span class="etiq">Type</span>
            <span class="ligne-texte">
              <span class="val${type.finale ? ' val-finale' : ''}" style="display:flex;align-items:center;gap:6px">${type.finale ? etoile : ''}${type.titre}</span>
              <small>${detailType(type)}</small>
            </span>
            <span class="chevron">${icons.chevron}</span>
          </button>
        </section>

        <h2 class="titre-section">Les joueurs</h2>
        ${cartes}

        <div style="flex:1;min-height:8px"></div>
        <div class="gros-boutons">
          <button type="button" class="gros-bouton gros-bouton-plein" disabled title="Arrive en V3">
            <strong>Jouer en direct</strong><span>Bientôt</span>
          </button>
          <button type="button" class="gros-bouton gros-bouton-contour" data-score ${pret ? '' : 'disabled'}>
            <strong>Score final</strong><span>Partie déjà jouée</span>
          </button>
        </div>
        ${pret ? '' : '<p class="texte-doux">Choisis tous les joueurs pour continuer.</p>'}
      `;

      el.querySelector('[data-fermer]').addEventListener('click', () => retour());
      el.querySelector('[data-format]').addEventListener('click', choisirFormat);
      el.querySelector('[data-type]').addEventListener('click', choisirType);
      el.querySelectorAll('[data-place]').forEach(x => x.addEventListener('click', () => {
        const [i, k] = x.dataset.place.split(',').map(Number);
        choisirJoueur(i, k);
      }));
      el.querySelector('[data-score]').addEventListener('click', () => aller('score'));
    }

    function choisirFormat() {
      const options = Object.entries(FORMATS).map(([id, f]) => `
        <label>
          <input type="radio" name="format" value="${id}"${id === b.format ? ' checked' : ''}>
          <span class="ligne-texte"><span style="font-weight:700">${f.code}</span><small>${id === 'perso' ? 'Équipes au choix' : f.nom}</small></span>
          <span class="radio" aria-hidden="true"></span>
        </label>`).join('');
      const contenu = document.createElement('div');
      contenu.innerHTML = `
        <fieldset class="choix" style="border:0;margin:0;padding:0"><legend class="visually-hidden">Format</legend>${options}</fieldset>
        <div class="carte" data-perso style="padding:14px;margin-top:8px;display:flex;flex-direction:column;gap:12px" ${b.format === 'perso' ? '' : 'hidden'}>
          ${[0, 1].map(i => `
            <div class="compteur">
              <span>Équipe ${i + 1}</span>
              <span class="ctrl">
                <button type="button" class="btn-rond" data-moins="${i}" aria-label="Un joueur de moins dans l’équipe ${i + 1}">−</button>
                <span class="n" data-n="${i}" aria-live="polite">${b.format === 'perso' ? b.taille[i] : FORMATS.perso.taille[i]}</span>
                <button type="button" class="btn-rond" data-plus="${i}" aria-label="Un joueur de plus dans l’équipe ${i + 1}">+</button>
              </span>
            </div>`).join('')}
        </div>`;

      let taillePerso = b.format === 'perso' ? [...b.taille] : [...FORMATS.perso.taille];
      const feuille = ouvrirFeuille({ titre: 'Format', contenu, action: 'OK' });
      const blocPerso = contenu.querySelector('[data-perso]');
      const majCompteurs = () => {
        [0, 1].forEach(i => {
          contenu.querySelector(`[data-n="${i}"]`).textContent = taillePerso[i];
          contenu.querySelector(`[data-moins="${i}"]`).disabled = taillePerso[i] <= 1;
          contenu.querySelector(`[data-plus="${i}"]`).disabled = taillePerso[i] >= 4;
        });
      };
      majCompteurs();

      contenu.querySelector('fieldset').addEventListener('change', e => {
        const f = e.target.value;
        if (f === 'perso') {
          blocPerso.hidden = false;
          maj(changerFormat(b, 'perso', taillePerso));
        } else {
          maj(changerFormat(b, f));
          feuille.fermer();
        }
      });
      contenu.querySelectorAll('[data-moins],[data-plus]').forEach(x => x.addEventListener('click', () => {
        const i = Number(x.dataset.moins ?? x.dataset.plus);
        taillePerso[i] += x.dataset.plus !== undefined ? 1 : -1;
        majCompteurs();
        maj(changerFormat(b, 'perso', taillePerso));
      }));
    }

    function choisirType() {
      const types = typesPour(b.format);
      const contenu = `<fieldset class="choix" style="border:0;margin:0;padding:0"><legend class="visually-hidden">Type de partie</legend>
        ${types.map(t => `
          <label${t.finale ? ' style="background:var(--gold-bg);box-shadow:inset 0 0 0 1.5px var(--gold-border)"' : ''}>
            <input type="radio" name="type" value="${t.id}"${t.id === b.type ? ' checked' : ''}>
            <span class="ligne-texte">
              <span style="font-weight:600;display:flex;align-items:center;gap:6px${t.finale ? ';color:var(--gold-text)' : ''}">${t.finale ? etoile : ''}${t.titre}</span>
              <small>${t.finale ? 'Partie en 15 points · le PEP compte ×1,2' : `Partie en ${t.pts} points`}</small>
            </span>
            <span class="radio" aria-hidden="true"></span>
          </label>`).join('')}</fieldset>`;
      const feuille = ouvrirFeuille({ titre: `Type de partie · ${FORMATS[b.format].nom}`, contenu });
      feuille.corps.querySelector('fieldset').addEventListener('change', e => {
        maj({ ...b, type: e.target.value });
        feuille.fermer();
      });
    }

    function choisirJoueur(i, k) {
      const pris = new Set(b.equipes.flat().filter(Boolean));
      const actuel = b.equipes[i][k];
      const dispo = joueurs
        .filter(j => !pris.has(j.id) || j.id === actuel)
        .sort((x, y) => (x.id === moi?.id ? -1 : y.id === moi?.id ? 1 : x.prenom.localeCompare(y.prenom, 'fr')));

      const contenu = document.createElement('div');
      contenu.className = 'carte liste-choix';
      contenu.innerHTML = dispo.map(j => `
          <button type="button" class="ligne" data-j="${j.id}" aria-pressed="${j.id === actuel}">
            <span class="avatar${j.id === moi?.id ? ' avatar-moi' : ''}">${echapper(initiales(j.prenom))}</span>
            <span class="ligne-texte"><span style="font-weight:600">${echapper(j.prenom)}${j.id === moi?.id ? ' <small>(toi)</small>' : ''}</span></span>
            ${j.id === actuel ? '<span class="coche" aria-hidden="true">✓</span>' : ''}
          </button>`).join('')
        + (actuel ? '<button type="button" class="ligne" data-j="" style="color:var(--neg)"><span class="ligne-texte">Retirer ce joueur</span></button>' : '')
        + (!dispo.length ? '<p class="texte-doux" style="padding:16px">Tous les joueurs de la ligue sont déjà pris.</p>' : '')
        + `<button type="button" class="ligne" data-ajouter style="color:var(--link)">
             <span class="avatar" aria-hidden="true">${icons.plus}</span>
             <span class="ligne-texte"><span style="font-weight:600">Ajouter un joueur</span><small>Pour un pote qui n’a pas l’appli</small></span>
           </button>
           <form class="formulaire" data-form-ajout hidden style="padding:12px 14px;gap:10px">
             <label class="champ"><span>Prénom</span>
               <input name="prenom" autocomplete="off" autocapitalize="words" maxlength="20" required></label>
             <p class="erreur" role="alert" data-erreur-ajout></p>
             <button class="btn btn-principal btn-bloc" type="submit">Ajouter à la ligue</button>
           </form>`;

      const titre = individuel(b.format) ? `Joueur ${i + 1}` : `Équipe ${i + 1} · Joueur ${k + 1}`;
      const feuille = ouvrirFeuille({ titre, contenu });
      const placer = id => {
        const equipes = b.equipes.map(eq => [...eq]);
        equipes[i][k] = id || null;
        maj({ ...b, equipes });
        feuille.fermer();
      };
      contenu.querySelectorAll('[data-j]').forEach(x => x.addEventListener('click', () => placer(x.dataset.j)));

      const form = contenu.querySelector('[data-form-ajout]');
      const erreurAjout = contenu.querySelector('[data-erreur-ajout]');
      contenu.querySelector('[data-ajouter]').addEventListener('click', e => {
        e.currentTarget.hidden = true;
        form.hidden = false;
        form.prenom.focus();
      });
      form.addEventListener('submit', async e => {
        e.preventDefault();
        const saisi = form.prenom.value.trim().replace(/\s+/g, ' ');
        const prenom = saisi.charAt(0).toUpperCase() + saisi.slice(1);
        const pareil = p => p.localeCompare(prenom, 'fr', { sensitivity: 'base' }) === 0;
        erreurAjout.textContent = '';
        if (!prenom) return;
        const existant = joueurs.find(j => pareil(j.prenom));
        if (existant) {
          erreurAjout.textContent = `${existant.prenom} est déjà dans la ligue. Mets l’initiale du nom pour les distinguer (ex. ${prenom} B.).`;
          return;
        }
        const bouton = form.querySelector('[type="submit"]');
        bouton.disabled = true;
        bouton.textContent = 'Ajout…';
        try {
          const j = await ajouterJoueur(prenom);
          joueurs.push(j);
          parId[j.id] = j;
          placer(j.id);
        } catch (err) {
          console.error(err);
          erreurAjout.textContent = 'Impossible d’ajouter ce joueur. Vérifie ta connexion et réessaie.';
          bouton.disabled = false;
          bouton.textContent = 'Ajouter à la ligue';
        }
      });
    }

    ecrireBrouillon(b);
    dessiner();
  },
};
