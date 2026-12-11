// Le fil de la ligue : dernières parties, lues par paquets (peu de lectures Firestore).

import { col } from './firebase.js';
import { session } from './session.js';
import { echapper } from './ui/outils.js';
import {
  getDocs, query, orderBy, limit, startAfter,
} from 'https://cdn.jsdelivr.net/npm/firebase@10.12.0/firestore/+esm';

/** Les `n` parties les plus récentes (après `curseur` pour la suite). Renvoie { parties, curseur, fin }. */
export async function chargerParties(n, curseur = null) {
  const ligueId = session.profil?.ligueActive;
  if (!ligueId) return { parties: [], curseur: null, fin: true };
  // Un seul tri : deux tris demanderaient un index composite à créer dans la console.
  const morceaux = [orderBy('joueLe', 'desc')];
  if (curseur) morceaux.push(startAfter(curseur));
  morceaux.push(limit(n));
  const snap = await getDocs(query(col('ligues', ligueId, 'parties'), ...morceaux));
  return {
    parties: snap.docs.map(d => ({ id: d.id, ...d.data() })),
    curseur: snap.docs.at(-1) || curseur,
    fin: snap.size < n,
  };
}

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

/** « aujourd’hui », « hier », « mardi », « 3 déc. », « 3 déc. 2025 ». */
export function quand(ts) {
  const d = ts?.toDate ? ts.toDate() : new Date(ts);
  const minuit = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const ecart = Math.round((minuit(new Date()) - minuit(d)) / 86400000);
  if (ecart <= 0) return 'aujourd’hui';
  if (ecart === 1) return 'hier';
  if (ecart < 7) return JOURS[d.getDay()];
  const opts = { day: 'numeric', month: 'short' };
  if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
  return d.toLocaleDateString('fr-FR', opts);
}

const coupe = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"/></svg>';

/**
 * Une ligne du fil : les gagnants en premier (« Thomas & Sliman 13 – 9 Steven & Martin »).
 * Si j'ai joué, l'icône dit si j'ai gagné ou perdu, et mon PEP gagné/perdu s'affiche.
 */
export function ligneFil(p, monId) {
  const nom = id => p.prenoms?.[id] || '?';
  const noms = eq => echapper(eq.joueurs.map(nom).join(' & '));
  const G = p.equipes[p.gagnante];
  const autres = p.equipes.filter((_, i) => i !== p.gagnante).sort((a, b) => b.score - a.score);
  const jai = p.equipes.some(e => e.joueurs.includes(monId));
  const jaiGagne = G.joueurs.includes(monId);
  const delta = jai ? p.pep?.[monId] : null;

  const score = autres.length === 1
    ? `<b>${noms(G)}</b> <span class="fil-score">${G.score} – ${autres[0].score}</span> <span class="fil-perdant">${noms(autres[0])}</span>`
    : `<b>${noms(G)}</b> <span class="fil-score">${G.score}</span> <span class="fil-perdant">${autres.map(e => `${noms(e)} ${e.score}`).join(' · ')}</span>`;
  const extras = [
    p.finale ? '<span class="fil-tag fil-finale">⭐ Finale</span>' : '',
    p.chauds ? '<span class="fil-tag" title="On était un peu chauds">🍺</span>' : '',
  ].join('');

  return `
    <div class="fil-ligne">
      <span class="fil-icone${jai ? (jaiGagne ? ' fil-v' : ' fil-d') : ''}">${jai ? (jaiGagne ? 'V' : 'D') : coupe}</span>
      <span class="fil-texte">${score}${extras}</span>
      <span class="fil-droite">
        <span class="fil-quand">${quand(p.joueLe)}</span>
        ${delta != null ? `<span class="${delta >= 0 ? 'delta-pos' : 'delta-neg'}">${delta > 0 ? '+' : ''}${String(delta).replace('-', '−')}</span>` : ''}
      </span>
    </div>`;
}
