// Score final d'une partie déjà jouée, puis résultat (PEP gagné / perdu) avec « Revanche ».

import { icons } from '../ui/icons.js';
import { aller, retour, remplacer } from '../router.js';
import { session, initiales } from '../session.js';
import { echapper } from '../ui/outils.js';
import { typeDe, individuel, libelleFormat } from '../formats.js';
import { lireBrouillon, complet, effacerBrouillon } from '../brouillon.js';
import { joueursLigue, monJoueur, enregistrerPartie } from '../parties.js';

const nombre = n => new Intl.NumberFormat('fr-FR').format(n);
const signe = n => (n > 0 ? `+${n}` : `${n}`.replace('-', '−'));

function dateDuChoix(choix, autre) {
  const d = new Date();
  if (choix === 'hier') d.setDate(d.getDate() - 1);
  if (choix === 'autre' && autre) {
    const [a, m, j] = autre.split('-').map(Number);
    return new Date(a, m - 1, j, 12);
  }
  return d;
}

export default {
  titre: 'Score final',
  pleinEcran: true,
  async rendu(el) {
    const b = lireBrouillon();
    if (!b || !complet(b) || b.ligueId !== session.profil.ligueActive) return remplacer('nouvelle');

    const joueurs = await joueursLigue();
    const moi = monJoueur(joueurs);
    const parId = Object.fromEntries(joueurs.map(j => [j.id, j]));
    const type = typeDe(b.format, b.type);
    const max = type.pts;
    const n = b.equipes.length;
    const scores = Array(n).fill(0);

    const nomsEquipe = eq => eq.map(id => parId[id]?.prenom || '?');
    const avatars = eq => eq.map(id => `<span class="avatar${id === moi?.id ? ' avatar-moi' : ''}">${echapper(initiales(parId[id]?.prenom))}</span>`).join('');

    el.innerHTML = `
      <header class="entete">
        <button class="rond" type="button" data-retour aria-label="Retour">${icons.retour}</button>
        <div class="entete-titres entete-centre"><h1>Score final</h1><span class="sous-titre">${echapper(libelleFormat(b.format, b.taille))} · partie en ${max}${type.finale ? ' ⭐' : ''}</span></div>
        <span class="espace-rond"></span>
      </header>

      <section class="carte carte-score${n === 3 ? ' trois' : ''}" aria-label="Score">
        <div class="colonnes-score">
          ${b.equipes.map((eq, i) => `
            <div class="colonne-score">
              <span class="etat" data-etat="${i}"></span>
              <span class="pile-avatars">${avatars(eq)}</span>
              <span class="noms">${echapper(nomsEquipe(eq).join(' & '))}</span>
              <input class="score-chiffre" data-score="${i}" type="number" inputmode="numeric" min="0" max="${max}" value="0"
                aria-label="Score de ${echapper(nomsEquipe(eq).join(' et '))}">
              <span class="plus-moins">
                <button type="button" class="btn-rond" data-moins="${i}" aria-label="Retirer un point">−</button>
                <button type="button" class="btn-rond" data-plus="${i}" aria-label="Ajouter un point">+</button>
              </span>
            </div>`).join('')}
        </div>
      </section>

      <label class="carte ligne" style="cursor:pointer">
        <span class="icone-doree" aria-hidden="true">🍺</span>
        <span class="ligne-texte"><span style="font-weight:600">On était un peu chauds</span><small>Ça se verra sur la carte du match</small></span>
        <span class="interrupteur"><input type="checkbox" data-chauds><span></span></span>
      </label>

      <div class="carte">
        <div class="ligne">
          <label for="quand" style="flex:1;font-weight:500">Jouée</label>
          <select id="quand" class="select-discret" data-quand>
            <option value="aujourdhui">Aujourd’hui</option>
            <option value="hier">Hier</option>
            <option value="autre">Autre jour…</option>
          </select>
        </div>
        <div class="ligne" data-ligne-date hidden>
          <label for="date" style="flex:1;font-weight:500">Date</label>
          <input id="date" type="date" data-date class="select-discret" max="${new Date().toISOString().slice(0, 10)}">
        </div>
      </div>

      <p class="erreur" role="alert" data-erreur></p>
      <div style="flex:1"></div>
      <button class="btn btn-principal btn-bloc" type="button" data-enregistrer disabled>Enregistrer la partie</button>
    `;

    const inputs = [...el.querySelectorAll('[data-score]')];
    const bouton = el.querySelector('[data-enregistrer]');
    const erreur = el.querySelector('[data-erreur]');

    // Valide le score : exactement une équipe à `max`, les autres en dessous.
    function verifier() {
      const gagnantes = scores.filter(s => s === max).length;
      inputs.forEach((x, i) => {
        x.classList.toggle('gagne', scores[i] === max);
        el.querySelector(`[data-etat="${i}"]`).textContent = scores[i] === max && gagnantes === 1 ? (n === 3 ? 'GAGNANT' : (b.equipes[i].length > 1 ? 'GAGNANTS' : 'GAGNANT')) : '';
        el.querySelector(`[data-moins="${i}"]`).disabled = scores[i] <= 0;
        el.querySelector(`[data-plus="${i}"]`).disabled = scores[i] >= max;
      });
      erreur.textContent = gagnantes > 1 ? `Une seule équipe peut atteindre ${max}.` : '';
      bouton.disabled = gagnantes !== 1;
      bouton.textContent = gagnantes === 1 ? 'Enregistrer la partie' : `Il faut une équipe à ${max} points`;
    }

    const fixer = (i, v) => {
      scores[i] = Math.max(0, Math.min(max, Number.isFinite(v) ? Math.round(v) : 0));
      inputs[i].value = scores[i];
      verifier();
    };

    inputs.forEach((x, i) => {
      x.addEventListener('focus', () => x.select());
      x.addEventListener('input', () => { if (x.value !== '') fixer(i, Number(x.value)); });
      x.addEventListener('blur', () => fixer(i, Number(x.value)));
    });
    el.querySelectorAll('[data-plus]').forEach(x => x.addEventListener('click', () => fixer(+x.dataset.plus, scores[+x.dataset.plus] + 1)));
    el.querySelectorAll('[data-moins]').forEach(x => x.addEventListener('click', () => fixer(+x.dataset.moins, scores[+x.dataset.moins] - 1)));

    const quand = el.querySelector('[data-quand]');
    quand.addEventListener('change', () => { el.querySelector('[data-ligne-date]').hidden = quand.value !== 'autre'; });
    el.querySelector('[data-retour]').addEventListener('click', () => retour('nouvelle'));

    bouton.addEventListener('click', async () => {
      erreur.textContent = '';
      bouton.disabled = true;
      bouton.textContent = 'Enregistrement…';
      try {
        const equipes = b.equipes.map((eq, i) => ({ joueurs: eq, score: scores[i] }));
        const res = await enregistrerPartie({
          format: b.format, taille: b.taille, type: b.type, maxPts: max, finale: !!type.finale,
          equipes, chauds: el.querySelector('[data-chauds]').checked,
          joueLe: dateDuChoix(quand.value, el.querySelector('[data-date]').value),
        });
        afficherResultat(res, equipes);
      } catch (e) {
        console.error(e);
        erreur.textContent = 'La partie n’a pas pu être enregistrée. Vérifie ta connexion et réessaie.';
        verifier();
      }
    });

    function afficherResultat({ deltas, apres }, equipes) {
      const gagnante = equipes.findIndex(e => e.score === max);
      const lignes = equipes.flatMap((e, i) => e.joueurs.map(id => ({ id, gagne: i === gagnante })))
        .sort((x, y) => deltas[y.id] - deltas[x.id]);
      const gagnants = nomsEquipe(equipes[gagnante].joueurs).join(' & ');
      const score = equipes.map(e => e.score).join(' – ');

      el.innerHTML = `
        <div style="height:8px"></div>
        <section class="bloc-vert" style="text-align:center;display:flex;flex-direction:column;gap:6px;align-items:center">
          <span style="font-size:11px;font-weight:600;letter-spacing:1.4px;text-transform:uppercase;color:var(--dark-muted)">Partie enregistrée</span>
          <span style="font-family:var(--font-titre);font-size:44px;font-weight:700;line-height:1.1">${score}</span>
          <span style="font-size:15px">Victoire de <b>${echapper(gagnants)}</b></span>
        </section>
        <h2 class="titre-section">PEP</h2>
        <div class="carte">
          ${lignes.map(({ id }) => `
            <div class="ligne">
              <span class="avatar${id === moi?.id ? ' avatar-moi' : ''}">${echapper(initiales(parId[id]?.prenom))}</span>
              <span class="ligne-texte"><span style="font-weight:600">${echapper(parId[id]?.prenom)}</span><small>${nombre(apres[id])} PEP</small></span>
              <span class="${deltas[id] >= 0 ? 'delta-pos' : 'delta-neg'}">${signe(deltas[id])}</span>
            </div>`).join('')}
        </div>
        <div style="flex:1"></div>
        <div class="gros-boutons">
          <button type="button" class="gros-bouton gros-bouton-contour" data-revanche><strong>Revanche</strong><span>Mêmes équipes</span></button>
          <button type="button" class="gros-bouton gros-bouton-plein" data-terminer><strong>Terminer</strong><span>Retour à l’accueil</span></button>
        </div>
      `;
      // Revanche : le brouillon (format, type, équipes) est gardé tel quel.
      el.querySelector('[data-revanche]').addEventListener('click', () => remplacer('nouvelle'));
      el.querySelector('[data-terminer]').addEventListener('click', () => { effacerBrouillon(); aller('accueil'); });
    }

    verifier();
  },
};
